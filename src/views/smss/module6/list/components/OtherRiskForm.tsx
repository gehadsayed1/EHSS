// React Imports
import { useDictionary } from '@/contexts/DictionaryContext'


// MUI Imports
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField'
import FormControl from '@mui/material/FormControl'
import InputLabel from '@mui/material/InputLabel'
import Select from '@mui/material/Select'
import MenuItem from '@mui/material/MenuItem'

// Enum Imports
import { RiskStatus } from '@/types/risk/enums'

// Type Imports
import type { OtherRiskData } from '../types'

type OtherRiskFormProps = {
  formData: Partial<OtherRiskData>
  onInputChange: (field: string) => (event: React.ChangeEvent<HTMLInputElement> | { target: { value: string; name?: string } }) => void
  statuses: { status: string; statusName: string }[]
}

const OtherRiskForm = ({ formData, onInputChange, statuses }: OtherRiskFormProps) => {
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

  return (
    <Grid container spacing={3}>
      <Grid size={{ xs: 12 }}>
        <TextField
          fullWidth
          label="Required Controls (English)"
          multiline
          rows={3}
          value={formData.requiredControls || ''}
          onChange={(e) => onInputChange('requiredControls')(e)}
          sx={textFieldStyles}
        />
      </Grid>
      <Grid size={{ xs: 12 }}>
        <TextField
          fullWidth
          label="Required Controls (Arabic)"
          multiline
          rows={3}
          value={formData.requiredControlsAr || ''}
          onChange={(e) => onInputChange('requiredControlsAr')(e)}
          sx={textFieldStyles}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField
          fullWidth
          type='date'
          label="Implementation Due Date"
          value={formData.implementationDueDate || ''}
          onChange={(e) => onInputChange('implementationDueDate')(e)}
          InputLabelProps={{
            shrink: true,
            sx: { '&.Mui-focused': { color: 'primary.main' } }
          }}
          sx={textFieldStyles}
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
            value={formData.status !== undefined && formData.status !== '' ? String(formData.status) : ''}
            onChange={handleSelectChange('status')}
            label={dictionary['shared']?.Status || 'Status'}
            labelId='status-select'
            sx={selectStyles}
          >
            {[
              { value: String(RiskStatus.Open), label: RiskStatus.getEnglishName(RiskStatus.Open) },
              { value: String(RiskStatus.InProgress), label: RiskStatus.getEnglishName(RiskStatus.InProgress) },
              { value: String(RiskStatus.Monitored), label: RiskStatus.getEnglishName(RiskStatus.Monitored) },
              { value: String(RiskStatus.Closed), label: RiskStatus.getEnglishName(RiskStatus.Closed) }
            ].map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Grid>
    </Grid>
  )
}

export default OtherRiskForm
