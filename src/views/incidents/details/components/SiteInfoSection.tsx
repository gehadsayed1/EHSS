import { Typography, Box } from '@mui/material'

import type { IncidentDetails } from '@/types/incidents'

type Props = {
  incident: IncidentDetails
  dictionary?: any
}

const DetailItem = ({
  icon,
  label,
  value,
  color = 'text.secondary'
}: {
  icon: string
  label: string
  value: React.ReactNode
  color?: string
}) => (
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
      <Typography
        variant='caption'
        sx={{ color: 'text.disabled', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.5px' }}
      >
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
  const shared = dictionary?.shared || {}

  const getYesNo = (val: boolean) => {
    return val ? shared.Yes || 'Yes' : shared.No || 'No'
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
          <Typography variant='h6' fontWeight={700}>
            {shared.SiteRecoveryTitle || 'Site Recovery & Loss Control'}
          </Typography>
          <Typography variant='body2' color='text.disabled'>
            {shared.SiteRecoverySubtitle || 'Information about damage and recovery status'}
          </Typography>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <DetailItem
          icon='ri-shield-check-line'
          label={shared.RecoveryActionTaken || 'Recovery Action Taken'}
          value={incident.recoveryAction || shared.NoneReported || 'None reported'}
        />

        <DetailItem icon='ri-fire-line' label={shared.HazardsRemoved || 'Hazards Removed?'} value={getYesNo(incident.hazardsRemoved)} />

        <DetailItem icon='ri-tools-line' label={shared.EquipmentRepaired || 'Equipment Repaired?'} value={getYesNo(incident.equipmentRepaired)} />
      </Box>
    </Box>
  )
}

export default SiteInfoSection
