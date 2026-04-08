// React Imports
import { useState, useEffect } from 'react'

// Next Imports
import { useParams } from 'next/navigation'

// MUI Imports
import Modal from '@mui/material/Modal'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import FormControl from '@mui/material/FormControl'
import InputLabel from '@mui/material/InputLabel'
import Select from '@mui/material/Select'
import MenuItem from '@mui/material/MenuItem'
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Divider from '@mui/material/Divider'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import Tooltip from '@mui/material/Tooltip'
import Stepper from '@mui/material/Stepper'
import Step from '@mui/material/Step'
import StepLabel from '@mui/material/StepLabel'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Radio from '@mui/material/Radio'
import RadioGroup from '@mui/material/RadioGroup'
import FormControlLabel from '@mui/material/FormControlLabel'

// Type Imports
import type { RiskDataType } from '@/services/riskService'
import type { Locale } from '@configs/i18n'
import { addRisk, updateRisk } from '@/services/riskService'

// Util Imports
import { getLocalizedUrl } from '@/utils/i18n'
import { useDictionary } from '@/contexts/DictionaryContext'

type Props = {
  open: boolean
  handleClose: () => void
  riskData?: any | null
  departments?: { id: string; name: string }[]
  users?: { id: string; name: string }[]
  locations?: { id: string; name: string }[]
  activities?: { id: string; name: string }[]
  statuses?: { status: string; statusName: string }[]
  onSuccess?: () => void
}

type RiskType = 'chemical' | 'other'

type BaseRiskData = {
  title: string
  titleAr: string
  description?: string
  descriptionAr?: string
  departmentId?: string
  riskOwnerId?: string
  locationId?: string
  activityId?: string
  currentControls?: string
  currentControlsAr?: string
  exposureMechanism?: string
  exposureMechanismAr?: string
  requiredControls?: string
  requiredControlsAr?: string
  responsiblePartyId?: string
  responsibleDepartmentId?: string
  implementationDueDate?: string
  status?: string
}

type ChemicalRiskData = BaseRiskData & {
  hazardIcon?: string
  hazardIconUrl?: string
  chemicalProductIdentifier?: string
  chemicalHazardIdentification?: string
  chemicalComposition?: string
  chemicalFirstAid?: string
  chemicalFireFighting?: string
  chemicalAccidentalRelease?: string
  chemicalHandlingStorage?: string
  chemicalExposureControls?: string
  chemicalPhysicalProperties?: string
  chemicalStabilityReactivity?: string
  chemicalToxicologicalInfo?: string
  chemicalEcologicalInfo?: string
  chemicalDisposal?: string
  chemicalTransportInfo?: string
  chemicalRegulatoryInfo?: string
  chemicalOtherInfo?: string
  chemicalSdsFileUrl?: string
}

type OtherRiskData = BaseRiskData

const AddRiskModal = ({
  open,
  handleClose,
  riskData,
  departments = [],
  users = [],
  locations = [],
  activities = [],
  statuses = [],
  onSuccess
}: Props) => {
  // States
  const [currentStep, setCurrentStep] = useState(0)
  const [riskType, setRiskType] = useState<RiskType | null>(null)

  const [baseFormData, setBaseFormData] = useState<BaseRiskData>({
    title: '',
    titleAr: '',
    description: '',
    descriptionAr: '',
    departmentId: '',
    riskOwnerId: '',
    locationId: '',
    activityId: '',
    currentControls: '',
    currentControlsAr: '',
    exposureMechanism: '',
    exposureMechanismAr: '',
    requiredControls: '',
    requiredControlsAr: '',
    responsiblePartyId: '',
    responsibleDepartmentId: '',
    implementationDueDate: '',
    status: ''
  })

  const [chemicalFormData, setChemicalFormData] = useState<Partial<ChemicalRiskData>>({
    hazardIcon: '',
    hazardIconUrl: '',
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
    chemicalOtherInfo: '',
    chemicalSdsFileUrl: ''
  })

  const [otherFormData, setOtherFormData] = useState<Partial<OtherRiskData>>({})

  const [loading, setLoading] = useState(false)

  // Hooks
  const { lang: locale } = useParams()
  const dictionary = useDictionary()

  const isEdit = riskData !== null

  useEffect(() => {
    if (open && riskData) {
      // Reset and populate form data for edit mode
      setRiskType(riskData.isChemical ? 'chemical' : 'other')
      setBaseFormData({
        title: riskData.title || '',
        titleAr: riskData.titleAr || '',
        description: riskData.description || '',
        descriptionAr: riskData.descriptionAr || '',
        departmentId: riskData.departmentId || '',
        riskOwnerId: riskData.riskOwnerId || '',
        locationId: riskData.locationId || '',
        activityId: riskData.activityId || '',
        currentControls: riskData.currentControls || '',
        currentControlsAr: riskData.currentControlsAr || '',
        exposureMechanism: riskData.exposureMechanism || '',
        exposureMechanismAr: riskData.exposureMechanismAr || '',
        requiredControls: riskData.requiredControls || '',
        requiredControlsAr: riskData.requiredControlsAr || '',
        responsiblePartyId: riskData.responsiblePartyId || '',
        responsibleDepartmentId: riskData.responsibleDepartmentId || '',
        implementationDueDate: riskData.implementationDueDate
          ? new Date(riskData.implementationDueDate).toISOString().split('T')[0]
          : '',
        status: riskData.status ? String(riskData.status) : ''
      })

      if (riskData.isChemical) {
        setChemicalFormData({
          hazardIcon: riskData.hazardIcon || '',
          hazardIconUrl: riskData.hazardIconUrl || '',
          chemicalProductIdentifier: riskData.chemicalProductIdentifier || '',
          chemicalHazardIdentification: riskData.chemicalHazardIdentification || '',
          chemicalComposition: riskData.chemicalComposition || '',
          chemicalFirstAid: riskData.chemicalFirstAid || '',
          chemicalFireFighting: riskData.chemicalFireFighting || '',
          chemicalAccidentalRelease: riskData.chemicalAccidentalRelease || '',
          chemicalHandlingStorage: riskData.chemicalHandlingStorage || '',
          chemicalExposureControls: riskData.chemicalExposureControls || '',
          chemicalPhysicalProperties: riskData.chemicalPhysicalProperties || '',
          chemicalStabilityReactivity: riskData.chemicalStabilityReactivity || '',
          chemicalToxicologicalInfo: riskData.chemicalToxicologicalInfo || '',
          chemicalEcologicalInfo: riskData.chemicalEcologicalInfo || '',
          chemicalDisposal: riskData.chemicalDisposal || '',
          chemicalTransportInfo: riskData.chemicalTransportInfo || '',
          chemicalRegulatoryInfo: riskData.chemicalRegulatoryInfo || '',
          chemicalOtherInfo: riskData.chemicalOtherInfo || ''
        })
      } else {
        setOtherFormData({
          requiredControls: riskData.requiredControls || '',
          requiredControlsAr: riskData.requiredControlsAr || '',
          implementationDueDate: riskData.implementationDueDate || '',
          status: String(riskData.status) || ''
        })
      }

      setCurrentStep(1) // Skip risk type selection in edit mode
    } else if (open) {
      // Reset form for new risk
      setCurrentStep(0)
      setRiskType(null)
      setBaseFormData({
        title: '',
        titleAr: '',
        description: '',
        descriptionAr: '',
        departmentId: '',
        riskOwnerId: '',
        locationId: '',
        activityId: '',
        currentControls: '',
        currentControlsAr: '',
        exposureMechanism: '',
        exposureMechanismAr: '',
        requiredControls: '',
        requiredControlsAr: '',
        responsiblePartyId: '',
        responsibleDepartmentId: '',
        implementationDueDate: '',
        status: ''
      })
      setChemicalFormData({
        hazardIcon: '',
        hazardIconUrl: '',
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
      setOtherFormData({
        requiredControls: '',
        requiredControlsAr: '',
        implementationDueDate: '',
        status: ''
      })
    }
  }, [open, riskData])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      let finalData: any

      if (riskType === 'chemical') {
        finalData = { ...baseFormData, ...chemicalFormData, isChemical: true }
      } else {
        finalData = { ...baseFormData, ...otherFormData, isChemical: false, status: Number(otherFormData.status) }
      }

      if (isEdit && riskData) {
        await updateRisk(riskData.id, finalData)
        console.log('Risk updated successfully')
      } else {
        await addRisk(finalData)
        console.log('Risk added successfully')
      }

      if (onSuccess) {
        onSuccess()
      }

      handleClose()
    } catch (error) {
      console.error('Error saving risk:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange =
    (field: string, formType: 'base' | 'chemical' | 'other' = 'base') =>
    (event: React.ChangeEvent<HTMLInputElement> | { target: { value: string; name?: string } }) => {
      const value = 'target' in event ? event.target.value : (event as any).value

      if (formType === 'base') {
        setBaseFormData(prev => ({ ...prev, [field]: value }))
      } else if (formType === 'chemical') {
        setChemicalFormData(prev => ({ ...prev, [field]: value }))
      } else {
        setOtherFormData(prev => ({ ...prev, [field]: value }))
      }
    }

  const getSteps = () => {
    if (isEdit) {
      return riskType === 'chemical'
        ? ['Basic Information', 'Chemical Details', 'Review']
        : ['Basic Information', 'Risk Details', 'Review']
    }

    return ['Risk Type', 'Basic Information', riskType === 'chemical' ? 'Chemical Details' : 'Risk Details', 'Review']
  }

  const steps = getSteps()

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const isStepValid = () => {
    if (currentStep === 0 && !isEdit) {
      return riskType !== null
    }

    if (currentStep === 1 || (currentStep === 0 && isEdit)) {
      return baseFormData.title.trim() !== ''
    }

    return true
  }

  return (
    <Modal
      open={open}
      onClose={handleClose}
      aria-labelledby='add-risk-modal-title'
      aria-describedby='add-risk-modal-description'
    >
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: { xs: '95%', sm: '90%', md: '85%', lg: '80%' },
          maxWidth: '1200px',
          maxHeight: '95vh',
          bgcolor: 'background.paper',
          borderRadius: 0.5,
          boxShadow: 24,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {/* Header */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            p: 2,
            borderBottom: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.default'
          }}
        >
          <Box>
            <Typography variant='h5' sx={{ fontWeight: 700, mb: 0.5 }}>
              {isEdit
                ? dictionary['shared']?.EditRisk || 'Edit Risk'
                : dictionary['shared']?.AddNewRisk || 'Add New Risk'}
            </Typography>
            <Typography variant='body2' sx={{ color: 'text.secondary' }}>
              {isEdit
                ? dictionary['shared']?.EditDescription || 'Update risk information'
                : dictionary['shared']?.AddDescription || 'Create a new risk assessment'}
            </Typography>
          </Box>
          <Tooltip title={dictionary['shared']?.Close}>
            <IconButton
              size='small'
              onClick={handleClose}
              sx={{
                color: 'text.secondary',
                '&:hover': {
                  color: 'primary.main',
                  bgcolor: 'primary.lighter'
                }
              }}
            >
              <i className='ri-close-line text-2xl' />
            </IconButton>
          </Tooltip>
        </Box>

        {/* Stepper */}
        {!isEdit && (
          <Box sx={{ px: 2, pt: 2 }}>
            <Stepper activeStep={currentStep} alternativeLabel>
              {steps.map(label => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>
          </Box>
        )}

        {/* Content */}
        <Box
          sx={{
            flex: 1,
            overflowY: 'auto',
            p: 2
          }}
        >
          <form onSubmit={handleSubmit}>
            {/* Risk Type Selection Step */}
            {currentStep === 0 && !isEdit && (
              <Grid container spacing={3} justifyContent='center'>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Card
                    sx={{
                      cursor: 'pointer',
                      border: riskType === 'chemical' ? 2 : 1,
                      borderColor: riskType === 'chemical' ? 'primary.main' : 'divider',
                      '&:hover': { borderColor: 'primary.main' }
                    }}
                    onClick={() => setRiskType('chemical')}
                  >
                    <CardContent sx={{ textAlign: 'center', p: 4 }}>
                      <i className='ri-flask-line text-4xl mb-2' style={{ color: '#1976d2' }} />
                      <Typography variant='h6' sx={{ fontWeight: 600, mb: 1 }}>
                        Chemical Risk
                      </Typography>
                      <Typography variant='body2' color='text.secondary'>
                        Assess chemical hazards, safety measures, and regulatory compliance
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Card
                    sx={{
                      cursor: 'pointer',
                      border: riskType === 'other' ? 2 : 1,
                      borderColor: riskType === 'other' ? 'primary.main' : 'divider',
                      '&:hover': { borderColor: 'primary.main' }
                    }}
                    onClick={() => setRiskType('other')}
                  >
                    <CardContent sx={{ textAlign: 'center', p: 4 }}>
                      <i className='ri-shield-line text-4xl mb-2' style={{ color: '#1976d2' }} />
                      <Typography variant='h6' sx={{ fontWeight: 600, mb: 1 }}>
                        Other Risk
                      </Typography>
                      <Typography variant='body2' color='text.secondary'>
                        Assess operational, safety, or environmental risks
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            )}

            {/* Basic Information Step */}
            {(currentStep === 1 || (currentStep === 0 && isEdit)) && (
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label={dictionary['shared']?.TitleEn || 'Title (English)'}
                    value={baseFormData.title}
                    onChange={handleInputChange('title', 'base')}
                    required
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        '& fieldset': { borderColor: 'divider' },
                        '&:hover fieldset': { borderColor: 'primary.main' },
                        '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                      }
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label={dictionary['shared']?.TitleAr || 'Title (Arabic)'}
                    value={baseFormData.titleAr}
                    onChange={handleInputChange('titleAr', 'base')}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        '& fieldset': { borderColor: 'divider' },
                        '&:hover fieldset': { borderColor: 'primary.main' },
                        '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                      }
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label={dictionary['shared']?.DescriptionEn || 'Description (English)'}
                    multiline
                    rows={3}
                    value={baseFormData.description}
                    onChange={handleInputChange('description', 'base')}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        '& fieldset': { borderColor: 'divider' },
                        '&:hover fieldset': { borderColor: 'primary.main' },
                        '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                      }
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label={dictionary['shared']?.DescriptionAr || 'Description (Arabic)'}
                    multiline
                    rows={3}
                    value={baseFormData.descriptionAr}
                    onChange={handleInputChange('descriptionAr', 'base')}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        '& fieldset': { borderColor: 'divider' },
                        '&:hover fieldset': { borderColor: 'primary.main' },
                        '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                      }
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <FormControl fullWidth>
                    <InputLabel id='department-select' sx={{ '&.Mui-focused': { color: 'primary.main' } }}>
                      {dictionary['shared']?.Department || 'Department'}
                    </InputLabel>
                    <Select
                      fullWidth
                      id='department-select'
                      value={baseFormData.departmentId}
                      onChange={handleInputChange('departmentId', 'base')}
                      label={dictionary['shared']?.Department || 'Department'}
                      labelId='department-select'
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: '8px',
                          '& fieldset': { borderColor: 'divider' },
                          '&:hover fieldset': { borderColor: 'primary.main' },
                          '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                        }
                      }}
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
                  <FormControl fullWidth>
                    <InputLabel id='risk-owner-select' sx={{ '&.Mui-focused': { color: 'primary.main' } }}>
                      {dictionary['shared']?.RiskOwner || 'Risk Owner'}
                    </InputLabel>
                    <Select
                      fullWidth
                      id='risk-owner-select'
                      value={baseFormData.riskOwnerId}
                      onChange={handleInputChange('riskOwnerId', 'base')}
                      label={dictionary['shared']?.RiskOwner || 'Risk Owner'}
                      labelId='risk-owner-select'
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: '8px',
                          '& fieldset': { borderColor: 'divider' },
                          '&:hover fieldset': { borderColor: 'primary.main' },
                          '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                        }
                      }}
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
                    <InputLabel id='location-select' sx={{ '&.Mui-focused': { color: 'primary.main' } }}>
                      Location
                    </InputLabel>
                    <Select
                      fullWidth
                      id='location-select'
                      value={baseFormData.locationId}
                      onChange={handleInputChange('locationId', 'base')}
                      label='Location'
                      labelId='location-select'
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: '8px',
                          '& fieldset': { borderColor: 'divider' },
                          '&:hover fieldset': { borderColor: 'primary.main' },
                          '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                        }
                      }}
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
                      value={baseFormData.activityId}
                      onChange={handleInputChange('activityId', 'base')}
                      label='Activity'
                      labelId='activity-select'
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: '8px',
                          '& fieldset': { borderColor: 'divider' },
                          '&:hover fieldset': { borderColor: 'primary.main' },
                          '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                        }
                      }}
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
                      value={baseFormData.responsiblePartyId}
                      onChange={handleInputChange('responsiblePartyId', 'base')}
                      label='Responsible Party'
                      labelId='responsible-party-select'
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: '8px',
                          '& fieldset': { borderColor: 'divider' },
                          '&:hover fieldset': { borderColor: 'primary.main' },
                          '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                        }
                      }}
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
                      value={baseFormData.responsibleDepartmentId}
                      onChange={handleInputChange('responsibleDepartmentId', 'base')}
                      label='Responsible Department'
                      labelId='responsible-department-select'
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: '8px',
                          '& fieldset': { borderColor: 'divider' },
                          '&:hover fieldset': { borderColor: 'primary.main' },
                          '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                        }
                      }}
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
                    label='Current Controls (English)'
                    multiline
                    rows={2}
                    value={baseFormData.currentControls}
                    onChange={handleInputChange('currentControls', 'base')}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        '& fieldset': { borderColor: 'divider' },
                        '&:hover fieldset': { borderColor: 'primary.main' },
                        '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                      }
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label='Current Controls (Arabic)'
                    multiline
                    rows={2}
                    value={baseFormData.currentControlsAr}
                    onChange={handleInputChange('currentControlsAr', 'base')}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        '& fieldset': { borderColor: 'divider' },
                        '&:hover fieldset': { borderColor: 'primary.main' },
                        '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                      }
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label='Exposure Mechanism (English)'
                    multiline
                    rows={2}
                    value={baseFormData.exposureMechanism}
                    onChange={handleInputChange('exposureMechanism', 'base')}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        '& fieldset': { borderColor: 'divider' },
                        '&:hover fieldset': { borderColor: 'primary.main' },
                        '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                      }
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label='Exposure Mechanism (Arabic)'
                    multiline
                    rows={2}
                    value={baseFormData.exposureMechanismAr}
                    onChange={handleInputChange('exposureMechanismAr', 'base')}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        '& fieldset': { borderColor: 'divider' },
                        '&:hover fieldset': { borderColor: 'primary.main' },
                        '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                      }
                    }}
                  />
                </Grid>
              </Grid>
            )}

            {/* Chemical Risk Details Step */}
            {currentStep === 2 && riskType === 'chemical' && (
              <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label='Hazard Icon'
                    value={chemicalFormData.hazardIcon}
                    onChange={handleInputChange('hazardIcon', 'chemical')}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        '& fieldset': { borderColor: 'divider' },
                        '&:hover fieldset': { borderColor: 'primary.main' },
                        '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                      }
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label='Hazard Icon URL'
                    value={chemicalFormData.hazardIconUrl}
                    onChange={handleInputChange('hazardIconUrl', 'chemical')}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        '& fieldset': { borderColor: 'divider' },
                        '&:hover fieldset': { borderColor: 'primary.main' },
                        '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                      }
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label='Chemical Product Identifier'
                    value={chemicalFormData.chemicalProductIdentifier}
                    onChange={handleInputChange('chemicalProductIdentifier', 'chemical')}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        '& fieldset': { borderColor: 'divider' },
                        '&:hover fieldset': { borderColor: 'primary.main' },
                        '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                      }
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label='Chemical Hazard Identification'
                    multiline
                    rows={3}
                    value={chemicalFormData.chemicalHazardIdentification}
                    onChange={handleInputChange('chemicalHazardIdentification', 'chemical')}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        '& fieldset': { borderColor: 'divider' },
                        '&:hover fieldset': { borderColor: 'primary.main' },
                        '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                      }
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label='Chemical Composition'
                    multiline
                    rows={3}
                    value={chemicalFormData.chemicalComposition}
                    onChange={handleInputChange('chemicalComposition', 'chemical')}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        '& fieldset': { borderColor: 'divider' },
                        '&:hover fieldset': { borderColor: 'primary.main' },
                        '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                      }
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label='First Aid Measures'
                    multiline
                    rows={3}
                    value={chemicalFormData.chemicalFirstAid}
                    onChange={handleInputChange('chemicalFirstAid', 'chemical')}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        '& fieldset': { borderColor: 'divider' },
                        '&:hover fieldset': { borderColor: 'primary.main' },
                        '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                      }
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label='Fire Fighting Measures'
                    multiline
                    rows={3}
                    value={chemicalFormData.chemicalFireFighting}
                    onChange={handleInputChange('chemicalFireFighting', 'chemical')}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        '& fieldset': { borderColor: 'divider' },
                        '&:hover fieldset': { borderColor: 'primary.main' },
                        '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                      }
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label='Accidental Release Measures'
                    multiline
                    rows={3}
                    value={chemicalFormData.chemicalAccidentalRelease}
                    onChange={handleInputChange('chemicalAccidentalRelease', 'chemical')}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        '& fieldset': { borderColor: 'divider' },
                        '&:hover fieldset': { borderColor: 'primary.main' },
                        '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                      }
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label='Handling and Storage'
                    multiline
                    rows={3}
                    value={chemicalFormData.chemicalHandlingStorage}
                    onChange={handleInputChange('chemicalHandlingStorage', 'chemical')}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        '& fieldset': { borderColor: 'divider' },
                        '&:hover fieldset': { borderColor: 'primary.main' },
                        '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                      }
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label='Exposure Controls'
                    multiline
                    rows={3}
                    value={chemicalFormData.chemicalExposureControls}
                    onChange={handleInputChange('chemicalExposureControls', 'chemical')}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        '& fieldset': { borderColor: 'divider' },
                        '&:hover fieldset': { borderColor: 'primary.main' },
                        '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                      }
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label='Physical Properties'
                    multiline
                    rows={3}
                    value={chemicalFormData.chemicalPhysicalProperties}
                    onChange={handleInputChange('chemicalPhysicalProperties', 'chemical')}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        '& fieldset': { borderColor: 'divider' },
                        '&:hover fieldset': { borderColor: 'primary.main' },
                        '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                      }
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label='Stability and Reactivity'
                    multiline
                    rows={3}
                    value={chemicalFormData.chemicalStabilityReactivity}
                    onChange={handleInputChange('chemicalStabilityReactivity', 'chemical')}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        '& fieldset': { borderColor: 'divider' },
                        '&:hover fieldset': { borderColor: 'primary.main' },
                        '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                      }
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label='Toxicological Information'
                    multiline
                    rows={3}
                    value={chemicalFormData.chemicalToxicologicalInfo}
                    onChange={handleInputChange('chemicalToxicologicalInfo', 'chemical')}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        '& fieldset': { borderColor: 'divider' },
                        '&:hover fieldset': { borderColor: 'primary.main' },
                        '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                      }
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label='Ecological Information'
                    multiline
                    rows={3}
                    value={chemicalFormData.chemicalEcologicalInfo}
                    onChange={handleInputChange('chemicalEcologicalInfo', 'chemical')}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        '& fieldset': { borderColor: 'divider' },
                        '&:hover fieldset': { borderColor: 'primary.main' },
                        '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                      }
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label='Disposal Considerations'
                    multiline
                    rows={3}
                    value={chemicalFormData.chemicalDisposal}
                    onChange={handleInputChange('chemicalDisposal', 'chemical')}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        '& fieldset': { borderColor: 'divider' },
                        '&:hover fieldset': { borderColor: 'primary.main' },
                        '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                      }
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label='Transport Information'
                    multiline
                    rows={3}
                    value={chemicalFormData.chemicalTransportInfo}
                    onChange={handleInputChange('chemicalTransportInfo', 'chemical')}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        '& fieldset': { borderColor: 'divider' },
                        '&:hover fieldset': { borderColor: 'primary.main' },
                        '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                      }
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label='Regulatory Information'
                    multiline
                    rows={3}
                    value={chemicalFormData.chemicalRegulatoryInfo}
                    onChange={handleInputChange('chemicalRegulatoryInfo', 'chemical')}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        '& fieldset': { borderColor: 'divider' },
                        '&:hover fieldset': { borderColor: 'primary.main' },
                        '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                      }
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label='Other Information'
                    multiline
                    rows={3}
                    value={chemicalFormData.chemicalOtherInfo}
                    onChange={handleInputChange('chemicalOtherInfo', 'chemical')}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        '& fieldset': { borderColor: 'divider' },
                        '&:hover fieldset': { borderColor: 'primary.main' },
                        '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                      }
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label='SDS File URL'
                    value={chemicalFormData.chemicalSdsFileUrl}
                    onChange={handleInputChange('chemicalSdsFileUrl', 'chemical')}
                    placeholder='https://example.com/sds-file.pdf'
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        '& fieldset': { borderColor: 'divider' },
                        '&:hover fieldset': { borderColor: 'primary.main' },
                        '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                      }
                    }}
                  />
                </Grid>
              </Grid>
            )}

            {/* Other Risk Details Step */}
            {currentStep === 2 && riskType === 'other' && (
              <Grid container spacing={3}>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label='Required Controls (English)'
                    multiline
                    rows={3}
                    value={otherFormData.requiredControls}
                    onChange={handleInputChange('requiredControls', 'other')}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        '& fieldset': { borderColor: 'divider' },
                        '&:hover fieldset': { borderColor: 'primary.main' },
                        '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                      }
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label='Required Controls (Arabic)'
                    multiline
                    rows={3}
                    value={otherFormData.requiredControlsAr}
                    onChange={handleInputChange('requiredControlsAr', 'other')}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        '& fieldset': { borderColor: 'divider' },
                        '&:hover fieldset': { borderColor: 'primary.main' },
                        '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                      }
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    type='date'
                    label='Implementation Due Date'
                    value={otherFormData.implementationDueDate}
                    onChange={handleInputChange('implementationDueDate', 'other')}
                    InputLabelProps={{
                      shrink: true,
                      sx: { '&.Mui-focused': { color: 'primary.main' } }
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        '& fieldset': { borderColor: 'divider' },
                        '&:hover fieldset': { borderColor: 'primary.main' },
                        '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                      }
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <FormControl fullWidth>
                    <InputLabel id='status-select' sx={{ '&.Mui-focused': { color: 'primary.main' } }}>
                      {dictionary['shared']?.Status || 'Status'}
                    </InputLabel>
                    <Select
                      fullWidth
                      id='status-select'
                      value={otherFormData.status}
                      onChange={handleInputChange('status', 'other')}
                      label={dictionary['shared']?.Status || 'Status'}
                      labelId='status-select'
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: '8px',
                          '& fieldset': { borderColor: 'divider' },
                          '&:hover fieldset': { borderColor: 'primary.main' },
                          '&.Mui-focused fieldset': { borderColor: 'primary.main' }
                        }
                      }}
                    >
                      {statuses.map(status => (
                        <MenuItem key={status.status} value={status.status}>
                          {status.statusName}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            )}

            {/* Review Step */}
            {((!isEdit && currentStep === 3) || (isEdit && currentStep === 2)) && (
              <Grid container spacing={3}>
                <Grid size={{ xs: 12 }}>
                  <Typography variant='h6' sx={{ mb: 3, fontWeight: 600 }}>
                    Review Risk Information
                  </Typography>
                  <Card sx={{ mb: 2 }}>
                    <CardContent>
                      <Typography variant='subtitle1' sx={{ fontWeight: 600, mb: 2 }}>
                        Basic Information
                      </Typography>
                      <Grid container spacing={2}>
                        <Grid size={{ xs: 12, md: 6 }}>
                          <Typography variant='body2' color='text.secondary'>
                            Title (EN):
                          </Typography>
                          <Typography variant='body1'>{baseFormData.title}</Typography>
                        </Grid>
                        <Grid size={{ xs: 12, md: 6 }}>
                          <Typography variant='body2' color='text.secondary'>
                            Title (AR):
                          </Typography>
                          <Typography variant='body1'>{baseFormData.titleAr}</Typography>
                        </Grid>
                        <Grid size={{ xs: 12 }}>
                          <Typography variant='body2' color='text.secondary'>
                            Description (EN):
                          </Typography>
                          <Typography variant='body1'>{baseFormData.description}</Typography>
                        </Grid>
                        <Grid size={{ xs: 12 }}>
                          <Typography variant='body2' color='text.secondary'>
                            Description (AR):
                          </Typography>
                          <Typography variant='body1'>{baseFormData.descriptionAr}</Typography>
                        </Grid>
                      </Grid>
                    </CardContent>
                  </Card>

                  <Card sx={{ mb: 2 }}>
                    <CardContent>
                      <Typography variant='subtitle1' sx={{ fontWeight: 600, mb: 2 }}>
                        Risk Type: {riskType === 'chemical' ? 'Chemical Risk' : 'Other Risk'}
                      </Typography>
                      {riskType === 'chemical' && chemicalFormData.chemicalProductIdentifier && (
                        <Typography variant='body1'>
                          Chemical Product: {chemicalFormData.chemicalProductIdentifier}
                        </Typography>
                      )}
                      {riskType === 'other' && otherFormData.requiredControls && (
                        <Typography variant='body1'>Required Controls: {otherFormData.requiredControls}</Typography>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>
            )}
          </form>
        </Box>

        {/* Footer */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            p: 2,
            borderTop: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.default'
          }}
        >
          <Button
            variant='outlined'
            color='secondary'
            onClick={currentStep === 0 ? handleClose : handleBack}
            disabled={loading}
            sx={{
              borderRadius: 2,
              px: 4,
              py: 1.5,
              fontWeight: 600,
              textTransform: 'none'
            }}
          >
            {currentStep === 0 ? dictionary['shared']?.Cancel || 'Cancel' : dictionary['shared']?.Back || 'Back'}
          </Button>

          <Box sx={{ display: 'flex', gap: 2 }}>
            {currentStep < steps.length - 1 ? (
              <Button
                variant='contained'
                disabled={!isStepValid() || loading}
                onClick={handleNext}
                sx={{
                  borderRadius: 2,
                  px: 4,
                  py: 1.5,
                  fontWeight: 600,
                  textTransform: 'none',
                  boxShadow: '0 4px 14px rgba(var(--mui-palette-primary-mainChannel) / 0.4)'
                }}
              >
                {dictionary['shared']?.next || 'Next'}
              </Button>
            ) : (
              <Button
                type='submit'
                variant='contained'
                disabled={loading || !isStepValid()}
                onClick={handleSubmit}
                sx={{
                  borderRadius: 2,
                  px: 4,
                  py: 1.5,
                  fontWeight: 600,
                  textTransform: 'none',
                  boxShadow: '0 4px 14px rgba(var(--mui-palette-primary-mainChannel) / 0.4)'
                }}
              >
                {loading
                  ? dictionary['shared']?.Saving || 'Saving...'
                  : isEdit
                    ? dictionary['shared']?.Update || 'Update'
                    : dictionary['shared']?.Add || 'Add'}{' '}
                {dictionary['shared']?.Risk || 'Risk'}
              </Button>
            )}
          </Box>
        </Box>
      </Box>
    </Modal>
  )
}

export default AddRiskModal
