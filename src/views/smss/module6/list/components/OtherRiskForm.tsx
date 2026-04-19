import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField'
import FormControl from '@mui/material/FormControl'
import InputLabel from '@mui/material/InputLabel'
import Select from '@mui/material/Select'
import MenuItem from '@mui/material/MenuItem'
import { RiskStatus } from '@/types/risk/enums'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import type { OtherRiskData } from '../types'

type OtherRiskFormProps = {
  formData: Partial<OtherRiskData>
  onInputChange: (
    field: string
  ) => (event: React.ChangeEvent<HTMLInputElement> | { target: { value: string; name?: string } }) => void
  statuses: { status: string; statusName: string }[]
}

const OtherRiskForm = ({ formData, onInputChange }: OtherRiskFormProps) => {
  const t = useRiskTranslations()

  const textFieldStyles = {
    '& .MuiOutlinedInput-root': {
      borderRadius: '8px',
      '& fieldset': { borderColor: 'divider' },
      '&:hover fieldset': { borderColor: 'primary.main' },
      '&.Mui-focused fieldset': { borderColor: 'primary.main' }
    }
  }

  const handleSelectChange = (field: string) => (event: { target: { value: string } }) => {
    onInputChange(field)({ target: { value: event.target.value, name: field } })
  }

  return (
    <Grid container spacing={3}>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField
          fullWidth
          type='date'
          label={t?.form?.implementationDueDate}
          value={formData.implementationDueDate || ''}
          onChange={e => onInputChange('implementationDueDate')(e)}
          InputLabelProps={{ shrink: true, sx: { '&.Mui-focused': { color: 'primary.main' } } }}
          sx={textFieldStyles}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <FormControl fullWidth>
          <InputLabel id='status-select' sx={{ '&.Mui-focused': { color: 'primary.main' } }}>
            {t?.form?.status}
          </InputLabel>
          <Select
            fullWidth
            id='status-select'
            value={formData.status !== undefined && formData.status !== '' ? String(formData.status) : ''}
            onChange={handleSelectChange('status')}
            label={t?.form?.status}
            labelId='status-select'
            sx={textFieldStyles}
          >
            {[
              { value: String(RiskStatus.Open), label: t?.enums?.riskStatus?.['0'] },
              { value: String(RiskStatus.InProgress), label: t?.enums?.riskStatus?.['1'] },
              { value: String(RiskStatus.Monitored), label: t?.enums?.riskStatus?.['2'] },
              { value: String(RiskStatus.Closed), label: t?.enums?.riskStatus?.['3'] }
            ].map(option => (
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
