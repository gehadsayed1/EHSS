import { Typography, Box } from '@mui/material'

import type { IncidentDetails } from '@/types/incidents'

type Props = {
  incident: IncidentDetails
  dictionary?: any
}

const DetailItem = ({ icon, label, value, color = 'text.secondary' }: { icon: string, label: string, value: React.ReactNode, color?: string }) => (
  <Box sx={{ display: 'flex', gap: 3, alignItems: 'center' }}>
    <Box 
      sx={{ 
        width: 38, 
        height: 38, 
        borderRadius: '6px', 
        bgcolor: 'secondary.lighter', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        flexShrink: 0,
        color: 'secondary.main'
      }}
    >
      <i className={icon} style={{ fontSize: 20 }} />
    </Box>
    <Box>
      <Typography variant='caption' sx={{ color: 'text.disabled', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.5px' }}>
        {label}
      </Typography>
      <Box sx={{ mt: 0.5 }}>
        <Typography variant='body1' fontWeight={500} color={color}>
          {value}
        </Typography>
      </Box>
    </Box>
  </Box>
)

const SiteInfoSection = ({ incident, dictionary }: Props) => {
  
  const getYesNo = (val: boolean) => {
    return val ? ((dictionary && dictionary['shared']?.Yes) || 'Yes') : ((dictionary && dictionary['shared']?.No) || 'No')
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
        <Box 
          sx={{ 
            width: 44, 
            height: 44, 
            borderRadius: '8px', 
            bgcolor: 'secondary.lighter', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            color: 'secondary.main'
          }}
        >
          <i className='ri-map-pin-2-line' style={{ fontSize: 24 }} />
        </Box>
        <Box>
          <Typography variant='h6' fontWeight={700}>Site Recovery & Loss Control</Typography>
          <Typography variant='body2' color='text.disabled'>Information about damage and recovery status</Typography>
        </Box>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 6 }}>
        
        <DetailItem 
          icon='ri-shield-check-line' 
          label='Recovery Action Taken' 
          value={incident.recoveryAction || 'None reported'} 
        />

        <DetailItem 
          icon='ri-money-dollar-circle-line' 
          label='Estimated Financial Loss' 
          value={incident.financialLoss != null ? `$${incident.financialLoss.toLocaleString()}` : '0.00'} 
          color='error.main'
        />

        <DetailItem 
          icon='ri-tools-line' 
          label='Equipment Repaired?' 
          value={getYesNo(incident.equipmentRepaired)} 
        />

        <DetailItem 
          icon='ri-fire-line' 
          label='Hazards Removed?' 
          value={getYesNo(incident.hazardsRemoved)} 
        />

      </Box>
    </Box>
  )
}

export default SiteInfoSection
