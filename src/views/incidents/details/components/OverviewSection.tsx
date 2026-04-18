import { Typography, Box, Chip, Button } from '@mui/material'

import type { IncidentDetails } from '@/types/incidents'
import { useAppPermission } from '@/hooks/usePermissions'

type Props = {
  incident: IncidentDetails
  locale: string
  dictionary?: any
  onAssignClick?: () => void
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

const OverviewSection = ({ incident, locale, dictionary, onAssignClick }: Props) => {
  const { hasPermission } = useAppPermission()

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 6 }}>

      <DetailItem
        icon='ri-hashtag'
        label={dictionary?.module_3?.incidents?.items?.incidentNumber || 'Incident Number'}
        value={incident.incidentNumber}
        color='primary.main'
      />

      <DetailItem
        icon='ri-calendar-event-line'
        label={dictionary?.shared?.Date || 'Date & Time'}
        value={new Date(incident.incidentDateTime).toLocaleString(locale)}
      />

      <DetailItem
        icon='ri-error-warning-line'
        label={dictionary?.shared?.Type || 'Incident Type'}
        value={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant='body1' fontWeight={500}>{incident.typeName}</Typography>
            <Typography variant='body2'>{incident.typeColor}</Typography>
          </Box>
        }
      />

      <DetailItem
        icon='ri-flashlight-line'
        label={dictionary?.shared?.Status || 'Status'}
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
        label={dictionary?.shared?.ReportedBy || 'Reported By'}
        value={incident.reportedByName}
      />

      <DetailItem
        icon='ri-shield-user-line'
        label={dictionary?.shared?.DirectOfficer || 'Direct Officer'}

        value={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant='body1' fontWeight={500}>
              {incident.directOfficerName || dictionary?.shared?.No_data_available || 'Not Assigned'}
            </Typography>

            {hasPermission('Incidents.Assign') && (
              <Button
                size='small'
                variant='outlined'
                color='primary'
                startIcon={<i className='ri-user-add-line' />}
                onClick={onAssignClick}
                sx={{
                  px: 2,
                  height: 32,
                  fontSize: '0.8rem',
                  marginTop: 1,
                  borderRadius: '8px',
                  fontWeight: 600,
                  borderWidth: '1.5px',
                  '&:hover': {
                    borderWidth: '1.5px',
                    bgcolor: 'rgba(var(--mui-palette-primary-mainChannel) / 0.08)'
                  }
                }}
              >
                {dictionary?.shared?.AssignOfficer || 'Assign'}
              </Button>
            )}
          </Box>
        }
      />

      <DetailItem
        icon='ri-map-pin-line'
        label={dictionary?.shared?.Location || 'Location'}
        value={locale === 'ar' && incident.locationAr ? incident.locationAr : incident.location}
      />

      <Box sx={{ gridColumn: { md: 'span 2' } }}>
        <DetailItem
          icon='ri-text-snippet'
          label={dictionary?.shared?.details || 'Detailed Description'}
          value={
            <Typography variant='body1' sx={{ lineHeight: 1.7, color: 'text.secondary' }}>
              {locale === 'ar' && incident.descriptionAr ? incident.descriptionAr : incident.description}
            </Typography>
          }
        />
      </Box>

      {incident.recoveryAction && (
        <Box sx={{ gridColumn: { md: 'span 2' } }}>
          <DetailItem
            icon='ri-shield-flash-line'
            label={dictionary?.shared?.RecoveryAction || 'Immediate Recovery Action'}
            value={incident.recoveryAction}
          />
        </Box>
      )}

      <DetailItem
        icon={incident.hazardsRemoved ? 'ri-checkbox-circle-line' : 'ri-error-warning-line'}
        label={dictionary?.shared?.HazardsRemoved || 'Hazards Removed?'}
        value={incident.hazardsRemoved ? (dictionary?.shared?.Yes || 'Yes') : (dictionary?.shared?.No || 'No')}
        color={incident.hazardsRemoved ? 'success.main' : 'warning.main'}
      />

      {incident.financialLoss !== null && incident.financialLoss !== undefined && (
        <DetailItem
          icon='ri-money-dollar-circle-line'
          label={dictionary?.shared?.FinancialLoss || 'Estimated Loss'}
          value={`${incident.financialLoss.toLocaleString()} ${locale === 'ar' ? 'ر.س' : 'SAR'}`}
          color='error.main'
        />
      )}

      {(incident.typeName?.includes('Property') || incident.typeName?.includes('تلف')) && (
         <DetailItem
          icon='ri-tools-line'
          label={dictionary?.shared?.EquipmentRepaired || 'Asset Repaired?'}
          value={incident.equipmentRepaired ? (dictionary?.shared?.Yes || 'Yes') : (dictionary?.shared?.No || 'No')}
          color={incident.equipmentRepaired ? 'success.main' : 'warning.main'}
        />
      )}


    </Box>
  )
}

export default OverviewSection
