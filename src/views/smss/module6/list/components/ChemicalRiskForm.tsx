// MUI Imports
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField'
import FormControl from '@mui/material/FormControl'
import InputLabel from '@mui/material/InputLabel'
import Select from '@mui/material/Select'
import MenuItem from '@mui/material/MenuItem'
import Typography from '@mui/material/Typography'
import Divider from '@mui/material/Divider'

// Enum Imports
import { RiskStatus } from '@/types/risk/enums'

// Type Imports
import type { ChemicalRiskData } from '../types'

type ChemicalRiskFormProps = {
  formData: Partial<ChemicalRiskData>
  onInputChange: (field: string) => (event: React.ChangeEvent<HTMLInputElement> | { target: { value: string; name?: string } }) => void
}

const ChemicalRiskForm = ({ formData, onInputChange }: ChemicalRiskFormProps) => {
  const textFieldStyles = {
    '& .MuiOutlinedInput-root': {
      borderRadius: '8px',
      '& fieldset': { borderColor: 'divider' },
      '&:hover fieldset': { borderColor: 'primary.main' },
      '&.Mui-focused fieldset': { borderColor: 'primary.main' }
    }
  }

  const handleSelectChange = (field: string) => (event: { target: { value: string } }) => {
    const value = event.target.value
    // Ensure the value is properly converted for enum comparison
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
          label="Chemical Product Identifier"
          value={formData.chemicalProductIdentifier || ''}
          onChange={(e) => onInputChange('chemicalProductIdentifier')(e)}
          sx={textFieldStyles}
        />
      </Grid>
      <Grid size={{ xs: 12 }}>
        <TextField
          fullWidth
          label="Chemical Hazard Identification"
          multiline
          rows={3}
          value={formData.chemicalHazardIdentification || ''}
          onChange={(e) => onInputChange('chemicalHazardIdentification')(e)}
          sx={textFieldStyles}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField
          fullWidth
          label="Chemical Composition"
          multiline
          rows={3}
          value={formData.chemicalComposition || ''}
          onChange={(e) => onInputChange('chemicalComposition')(e)}
          sx={textFieldStyles}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField
          fullWidth
          label="First Aid Measures"
          multiline
          rows={3}
          value={formData.chemicalFirstAid || ''}
          onChange={(e) => onInputChange('chemicalFirstAid')(e)}
          sx={textFieldStyles}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField
          fullWidth
          label="Fire Fighting Measures"
          multiline
          rows={3}
          value={formData.chemicalFireFighting || ''}
          onChange={(e) => onInputChange('chemicalFireFighting')(e)}
          sx={textFieldStyles}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField
          fullWidth
          label="Accidental Release Measures"
          multiline
          rows={3}
          value={formData.chemicalAccidentalRelease || ''}
          onChange={(e) => onInputChange('chemicalAccidentalRelease')(e)}
          sx={textFieldStyles}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField
          fullWidth
          label="Handling and Storage"
          multiline
          rows={3}
          value={formData.chemicalHandlingStorage || ''}
          onChange={(e) => onInputChange('chemicalHandlingStorage')(e)}
          sx={textFieldStyles}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField
          fullWidth
          label="Exposure Controls"
          multiline
          rows={3}
          value={formData.chemicalExposureControls || ''}
          onChange={(e) => onInputChange('chemicalExposureControls')(e)}
          sx={textFieldStyles}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField
          fullWidth
          label="Physical Properties"
          multiline
          rows={3}
          value={formData.chemicalPhysicalProperties || ''}
          onChange={(e) => onInputChange('chemicalPhysicalProperties')(e)}
          sx={textFieldStyles}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField
          fullWidth
          label="Stability and Reactivity"
          multiline
          rows={3}
          value={formData.chemicalStabilityReactivity || ''}
          onChange={(e) => onInputChange('chemicalStabilityReactivity')(e)}
          sx={textFieldStyles}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField
          fullWidth
          label="Toxicological Information"
          multiline
          rows={3}
          value={formData.chemicalToxicologicalInfo || ''}
          onChange={(e) => onInputChange('chemicalToxicologicalInfo')(e)}
          sx={textFieldStyles}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField
          fullWidth
          label="Ecological Information"
          multiline
          rows={3}
          value={formData.chemicalEcologicalInfo || ''}
          onChange={(e) => onInputChange('chemicalEcologicalInfo')(e)}
          sx={textFieldStyles}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField
          fullWidth
          label="Disposal Considerations"
          multiline
          rows={3}
          value={formData.chemicalDisposal || ''}
          onChange={(e) => onInputChange('chemicalDisposal')(e)}
          sx={textFieldStyles}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField
          fullWidth
          label="Transport Information"
          multiline
          rows={3}
          value={formData.chemicalTransportInfo || ''}
          onChange={(e) => onInputChange('chemicalTransportInfo')(e)}
          sx={textFieldStyles}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField
          fullWidth
          label="Regulatory Information"
          multiline
          rows={3}
          value={formData.chemicalRegulatoryInfo || ''}
          onChange={(e) => onInputChange('chemicalRegulatoryInfo')(e)}
          sx={textFieldStyles}
        />
      </Grid>
      <Grid size={{ xs: 12 }}>
        <TextField
          fullWidth
          label="Other Information"
          multiline
          rows={3}
          value={formData.chemicalOtherInfo || ''}
          onChange={(e) => onInputChange('chemicalOtherInfo')(e)}
          sx={textFieldStyles}
        />
      </Grid>
      <Grid size={{ xs: 12 }}>
        <TextField
          fullWidth
          label="SDS File URL"
          value={formData.chemicalSdsFileUrl || ''}
          onChange={(e) => onInputChange('chemicalSdsFileUrl')(e)}
          placeholder="https://example.com/sds-file.pdf"
          sx={textFieldStyles}
        />
      </Grid>
      
      <Divider sx={{ my: 3 }} />
      
      <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
        Risk Management Details
      </Typography>
      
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
          type="date"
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
          <InputLabel id="status-select">Status</InputLabel>
          <Select
            fullWidth
            id="status-select"
            value={formData.status !== undefined && formData.status !== '' ? String(formData.status) : ''}
            onChange={handleSelectChange('status')}
            label="Status"
            labelId="status-select"
            sx={textFieldStyles}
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

export default ChemicalRiskForm
