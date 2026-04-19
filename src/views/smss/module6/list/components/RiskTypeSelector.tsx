import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import type { RiskType } from '../types'

type RiskTypeSelectorProps = {
  selectedRiskType: RiskType | null
  onRiskTypeSelect: (type: RiskType) => void
}

const RiskTypeSelector = ({ selectedRiskType, onRiskTypeSelect }: RiskTypeSelectorProps) => {
  const t = useRiskTranslations()

  return (
    <Grid container spacing={3} justifyContent='center'>
      <Grid size={{ xs: 12, md: 6 }}>
        <Card
          sx={{
            cursor: 'pointer',
            border: selectedRiskType === 'chemical' ? 2 : 1,
            borderColor: selectedRiskType === 'chemical' ? 'primary.main' : 'divider',
            '&:hover': { borderColor: 'primary.main' }
          }}
          onClick={() => onRiskTypeSelect('chemical')}
        >
          <CardContent sx={{ textAlign: 'center', p: 4 }}>
            <i className='ri-flask-line text-4xl mb-2' style={{ color: '#1976d2' }} />
            <Typography variant='h6' sx={{ fontWeight: 600, mb: 1 }}>
              {t?.form?.type?.chemical}
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              {t?.form?.type?.chemicalDesc}
            </Typography>
          </CardContent>
        </Card>
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <Card
          sx={{
            cursor: 'pointer',
            border: selectedRiskType === 'other' ? 2 : 1,
            borderColor: selectedRiskType === 'other' ? 'primary.main' : 'divider',
            '&:hover': { borderColor: 'primary.main' }
          }}
          onClick={() => onRiskTypeSelect('other')}
        >
          <CardContent sx={{ textAlign: 'center', p: 4 }}>
            <i className='ri-shield-line text-4xl mb-2' style={{ color: '#1976d2' }} />
            <Typography variant='h6' sx={{ fontWeight: 600, mb: 1 }}>
              {t?.form?.type?.other}
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              {t?.form?.type?.otherDesc}
            </Typography>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  )
}

export default RiskTypeSelector
