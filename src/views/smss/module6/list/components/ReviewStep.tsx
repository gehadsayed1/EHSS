import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import type { BaseRiskData, ChemicalRiskData, OtherRiskData, RiskType } from '../types'

type ReviewStepProps = {
  baseFormData: BaseRiskData
  chemicalFormData: Partial<ChemicalRiskData>
  otherFormData: Partial<OtherRiskData>
  riskType: RiskType | null
}

const ReviewStep = ({ baseFormData, chemicalFormData, otherFormData, riskType }: ReviewStepProps) => {
  const t = useRiskTranslations()

  return (
    <Grid container spacing={3}>
      <Grid size={{ xs: 12 }}>
        <Typography variant='h6' sx={{ mb: 3, fontWeight: 600 }}>
          {t?.form?.review?.title}
        </Typography>
        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant='subtitle1' sx={{ fontWeight: 600, mb: 2 }}>
              {t?.form?.review?.basicInfo}
            </Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant='body2' color='text.secondary'>
                  {t?.form?.review?.titleEn}
                </Typography>
                <Typography variant='body1'>{baseFormData.title}</Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant='body2' color='text.secondary'>
                  {t?.form?.review?.titleAr}
                </Typography>
                <Typography variant='body1'>{baseFormData.titleAr}</Typography>
              </Grid>
              <Grid size={{ xs: 12 }}>
                <Typography variant='body2' color='text.secondary'>
                  {t?.form?.review?.descriptionEn}
                </Typography>
                <Typography variant='body1'>{baseFormData.description}</Typography>
              </Grid>
              <Grid size={{ xs: 12 }}>
                <Typography variant='body2' color='text.secondary'>
                  {t?.form?.review?.descriptionAr}
                </Typography>
                <Typography variant='body1'>{baseFormData.descriptionAr}</Typography>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        <Card sx={{ mb: 2 }}>
          <CardContent>
            <Typography variant='subtitle1' sx={{ fontWeight: 600, mb: 2 }}>
              {t?.form?.review?.riskTypeLabel}{' '}
              {riskType === 'chemical' ? t?.form?.review?.chemical : t?.form?.review?.other}
            </Typography>
            {riskType === 'chemical' && chemicalFormData.chemicalProductIdentifier && (
              <Typography variant='body1'>
                {t?.form?.review?.chemicalProduct} {chemicalFormData.chemicalProductIdentifier}
              </Typography>
            )}
            {riskType === 'other' && otherFormData.requiredControls && (
              <Typography variant='body1'>
                {t?.form?.review?.requiredControls} {otherFormData.requiredControls}
              </Typography>
            )}
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  )
}

export default ReviewStep
