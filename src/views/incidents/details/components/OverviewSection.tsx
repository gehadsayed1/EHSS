import { Typography, Box, Chip } from '@mui/material'

import type { IncidentDetails } from '@/types/incidents'

type Props = {
  incident: IncidentDetails
  locale: string
  dictionary?: any
}

const DetailItem = ({ icon, label, value, color = 'text.secondary' }: { icon: string, label: string, value: React.ReactNode, color?: string }) => (
  <Box sx={{ display: 'flex', gap: 3, alignItems: 'flex-start' }}>
    <Box
      sx={{
        width: 38,
        height: 38,
        
        bgcolor: 'action.hover',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        color: 'primary.main'
      }}
    >
      <i className={icon} style={{ fontSize: 20 }} />
    </Box>
    <Box>
      <Typography variant='caption' sx={{ color: 'text.disabled', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.5px' }}>
        {label}
      </Typography>
      <Box sx={{ mt: 0.5 }}>
        {typeof value === 'string' ? (
          <Typography variant='body1' fontWeight={500} color={color}>
            {value}
          </Typography>
        ) : (
          value
        )}
      </Box>
    </Box>
  </Box>
)

const OverviewSection = ({ incident, locale }: Props) => {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 6 }}>

      <DetailItem
        icon='ri-hashtag'
        label='Incident Number'
        value={incident.incidentNumber}
        color='primary.main'
      />

      <DetailItem
        icon='ri-calendar-event-line'
        label='Date & Time'
        value={new Date(incident.incidentDateTime).toLocaleString(locale)}
      />

      <DetailItem
        icon='ri-error-warning-line'
        label='Incident Type'
        value={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant='body1' fontWeight={500}>{incident.typeName}</Typography>
            <Typography variant='body2'>{incident.typeColor}</Typography>
          </Box>
        }
      />

      <DetailItem
        icon='ri-flashlight-line'
        label='Status'
        value={
          <Chip
            label={`${incident.statusColor} ${incident.statusName}`}
            size='small'
            variant='outlined'
            sx={{ fontWeight: 600, borderRadius: '4px' }}
          />
        }
      />

      <DetailItem
        icon='ri-user-follow-line'
        label='Reported By'
        value={incident.reportedByName}
      />

      <DetailItem
        icon='ri-shield-user-line'
        label='Direct Officer'
        value={incident.directOfficerName || 'Not Assigned'}
      />

      <DetailItem
        icon='ri-map-pin-line'
        label='Location'
        value={locale === 'ar' && incident.locationAr ? incident.locationAr : incident.location}
      />

      <Box sx={{ gridColumn: { md: 'span 2' } }}>
        <DetailItem
          icon='ri-text-snippet'
          label='Detailed Description'
          value={
            <Typography variant='body1' sx={{ lineHeight: 1.7, color: 'text.secondary' }}>
              {incident.description}
            </Typography>
          }
        />
      </Box>

    </Box>
  )
}

export default OverviewSection
