// MUI Imports
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField'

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

  return (
    <Grid container spacing={3}>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField
          fullWidth
          label="Hazard Icon"
          value={formData.hazardIcon || ''}
          onChange={(e) => onInputChange('hazardIcon')(e)}
          sx={textFieldStyles}
        />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField
          fullWidth
          label="Hazard Icon URL"
          value={formData.hazardIconUrl || ''}
          onChange={(e) => onInputChange('hazardIconUrl')(e)}
          sx={textFieldStyles}
        />
      </Grid>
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
    </Grid>
  )
}

export default ChemicalRiskForm
