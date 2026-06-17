import { useState, useEffect } from 'react'

import { Typography, Box, Chip, Button, IconButton, TextField, CircularProgress } from '@mui/material'

import { toast } from 'react-hot-toast'

import type { IncidentDetails } from '@/types/incidents'
import { useAppPermission } from '@/hooks/usePermissions'

import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { updateFinancialLoss, getIncidentCorrectiveActions } from '@/services/incident'

type Props = {
  incident: IncidentDetails
  locale: string
  dictionary?: any
  onAssignClick?: () => void
  onSuccess?: () => void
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
    <Box sx={{ flex: 1 }}>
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

const OverviewSection = ({ incident, locale, dictionary, onAssignClick, onSuccess }: Props) => {
  const { hasPermission } = useAppPermission()
  const shared = dictionary?.shared || {}
  const [isEditingLoss, setIsEditingLoss] = useState(false)
  const [tempLoss, setTempLoss] = useState(incident.financialLoss || 0)
  const [isSaving, setIsSaving] = useState(false)
  const [correctiveActions, setCorrectiveActions] = useState<any[]>([])
  const [loadingActions, setLoadingActions] = useState(true)

  useEffect(() => {
    let cancelled = false

    ;(async () => {
      try {
        const data = await getIncidentCorrectiveActions(incident.id)

        if (!cancelled) setCorrectiveActions(data)
      } catch {
        if (!cancelled) setCorrectiveActions([])
      } finally {
        if (!cancelled) setLoadingActions(false)
      }
    })()

    return () => { cancelled = true }
  }, [incident.id])

  const handleUpdateLoss = async () => {
    setIsSaving(true)

    try {
      await updateFinancialLoss({
        incidentId: incident.id,
        financialLoss: Number(tempLoss)
      })
      toast.success(dictionary?.shared?.UpdateSuccess || 'Value updated successfully')
      setIsEditingLoss(false)
      onSuccess?.()
    } catch (error) {
      console.error(error)
      toast.error(dictionary?.shared?.UpdateError || 'Failed to update value')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 6 }}>

      <DetailItem
        icon='ri-hashtag'
        label={shared.IncidentNumber || 'Incident Number'}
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

            {hasPermission(PERMISSIONS.INCIDENTS.ASSIGN) && (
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

      <DetailItem
        icon='ri-money-dollar-circle-line'
        label={dictionary?.shared?.FinancialLoss || 'Estimated Loss'}
        value={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {isEditingLoss ? (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <TextField
                  size='small'
                  type='number'
                  value={tempLoss}
                  onChange={e => setTempLoss(Number(e.target.value))}
                  sx={{ width: 120 }}
                  autoFocus
                />
                <IconButton size='small' color='success' onClick={handleUpdateLoss} disabled={isSaving}>
                  {isSaving ? <CircularProgress size={16} /> : <i className='ri-check-line' />}
                </IconButton>
                <IconButton size='small' color='error' onClick={() => setIsEditingLoss(false)} disabled={isSaving}>
                  <i className='ri-close-line' />
                </IconButton>
              </Box>
            ) : (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Typography variant='body1' fontWeight={500} color='error.main'>
                  {Number(incident.financialLoss || 0).toLocaleString()} {shared.SAR || 'SAR'}
                </Typography>
                {hasPermission(PERMISSIONS.INCIDENTS.EDIT) && (
                  <IconButton size='small' onClick={() => setIsEditingLoss(true)} sx={{ color: 'text.disabled' }}>
                    <i className='ri-edit-line' style={{ fontSize: 16 }} />
                  </IconButton>
                )}
              </Box>
            )}
          </Box>
        }
      />

      <Box sx={{ gridColumn: { md: 'span 2' } }}>
        <DetailItem
          icon='ri-text-snippet'
          label={shared.details || 'Detailed Description'}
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

      {(incident.typeName?.includes('Property') || incident.typeName?.includes('تلف')) && (
         <DetailItem
          icon='ri-tools-line'
          label={dictionary?.shared?.EquipmentRepaired || 'Asset Repaired?'}
          value={incident.equipmentRepaired ? (dictionary?.shared?.Yes || 'Yes') : (dictionary?.shared?.No || 'No')}
          color={incident.equipmentRepaired ? 'success.main' : 'warning.main'}
        />
      )}

      {/* Investigations */}
      <Box sx={{ gridColumn: { md: 'span 2' } }}>
        <DetailItem
          icon='ri-search-eye-line'
          label={dictionary?.shared?.Investigations || 'Investigations'}
          value={
            incident.investigations && incident.investigations.length > 0 ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Typography variant='body2' color='text.secondary' sx={{ mb: 0.5 }}>
                  {incident.investigations.length} {shared.Results || 'record(s)'}
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {incident.investigations.map((inv: any) => (
                    <Chip
                      key={inv.id}
                      label={inv.taskNumber}
                      size='small'
                      variant='tonal'
                      color='info'
                      sx={{ fontWeight: 600, fontFamily: 'monospace', borderRadius: '6px' }}
                    />
                  ))}
                </Box>
              </Box>
            ) : (
              <Typography variant='body2' color='text.disabled'>
                {dictionary?.shared?.No_data_available || 'No investigations'}
              </Typography>
            )
          }
        />
      </Box>

      {/* Corrective Actions */}
      <Box sx={{ gridColumn: { md: 'span 2' } }}>
        <DetailItem
          icon='ri-check-double-line'
          label={dictionary?.shared?.CorrectiveActions || 'Corrective Actions'}
          value={
            loadingActions ? (
              <CircularProgress size={18} sx={{ color: 'text.disabled' }} />
            ) : correctiveActions.length > 0 ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Typography variant='body2' color='text.secondary' sx={{ mb: 0.5 }}>
                  {correctiveActions.length} {shared.Results || 'record(s)'}
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {correctiveActions.map((ca: any) => (
                    <Chip
                      key={ca.id}
                      label={ca.actionNumber || ca.id}
                      size='small'
                      variant='tonal'
                      color='primary'
                      sx={{ fontWeight: 600, fontFamily: 'monospace', borderRadius: '6px' }}
                    />
                  ))}
                </Box>
              </Box>
            ) : (
              <Typography variant='body2' color='text.disabled'>
                {dictionary?.shared?.No_data_available || 'No corrective actions'}
              </Typography>
            )
          }
        />
      </Box>

    </Box>
  )
}

export default OverviewSection
