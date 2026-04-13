// MUI Imports
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'

// Type Imports
import type { BaseRiskData, ChemicalRiskData, OtherRiskData, RiskType } from '../types'

type ReviewStepProps = {
  baseFormData: BaseRiskData
  chemicalFormData: Partial<ChemicalRiskData>
  otherFormData: Partial<OtherRiskData>
  riskType: RiskType | null
}

const ReviewStep = ({ 
  baseFormData, 
  chemicalFormData, 
  otherFormData, 
  riskType 
}: ReviewStepProps) => {
  return (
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
                <Typography variant='body2' color='text.secondary'>Title (EN):</Typography>
                <Typography variant='body1'>{baseFormData.title}</Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant='body2' color='text.secondary'>Title (AR):</Typography>
                <Typography variant='body1'>{baseFormData.titleAr}</Typography>
              </Grid>
              <Grid size={{ xs: 12 }}>
                <Typography variant='body2' color='text.secondary'>Description (EN):</Typography>
                <Typography variant='body1'>{baseFormData.description}</Typography>
              </Grid>
              <Grid size={{ xs: 12 }}>
                <Typography variant='body2' color='text.secondary'>Description (AR):</Typography>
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
              <Typography variant='body1'>
                Required Controls: {otherFormData.requiredControls}
              </Typography>
            )}
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  )
}

export default ReviewStep
