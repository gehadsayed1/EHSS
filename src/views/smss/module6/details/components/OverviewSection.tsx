import { Typography, Box, Chip, Avatar } from '@mui/material'

import type { RiskDataType } from '@/services/riskService'
import { getRiskLifecycleStatus } from '@/utils/riskLifecycle'

type Props = {
  risk: RiskDataType
  locale: string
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
      <Typography
        variant='caption'
        sx={{ color: 'text.disabled', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.5px' }}
      >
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

const OverviewSection = ({ risk, locale }: Props) => {
  const lifecycle = getRiskLifecycleStatus(risk)

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 6 }}>
      <DetailItem icon='ri-hashtag' label='Risk Number' value={risk.riskNumber} color='primary.main' />

      <DetailItem
        icon='ri-calendar-event-line'
        label='Created Date'
        value={new Date(risk.createdAt).toLocaleString(locale)}
      />

      <DetailItem
        icon='ri-error-warning-line'
        label='Hazard Type'
        value={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {risk.hazardIconUrl ? (
              <Avatar src={risk.hazardIconUrl} alt={risk.hazardIcon} sx={{ width: 32, height: 32 }} />
            ) : (
              <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
                {risk.hazardIcon?.charAt(0) || 'H'}
              </Avatar>
            )}
            <Typography variant='body1' fontWeight={500}>
              {risk.hazardIcon}
            </Typography>
          </Box>
        }
      />

      <DetailItem
        icon='ri-flashlight-line'
        label='Status'
        value={
          <Chip
            label={`${lifecycle.statusColor} ${lifecycle.statusName}`}
            size='small'
            variant='outlined'
            sx={{ fontWeight: 600, borderRadius: '4px' }}
          />
        }
      />

      <DetailItem icon='ri-user-follow-line' label='Created By' value={risk.createdByName} />

      <DetailItem icon='ri-shield-user-line' label='Risk Owner' value={risk.riskOwnerName} />

      <DetailItem icon='ri-map-pin-line' label='Location' value={risk.locationName || 'Not Specified'} />

      <DetailItem icon='ri-building-line' label='Department' value={risk.departmentName} />

      <DetailItem icon='ri-settings-3-line' label='Activity' value={risk.activityName || 'Not Specified'} />

      {risk.implementationDueDate && (
        <DetailItem
          icon='ri-calendar-check-line'
          label='Implementation Due Date'
          value={new Date(risk.implementationDueDate).toLocaleDateString(locale)}
        />
      )}

      {risk.implementedAt && (
        <DetailItem
          icon='ri-checkbox-circle-line'
          label='Implemented Date'
          value={new Date(risk.implementedAt).toLocaleDateString(locale)}
        />
      )}

      <Box sx={{ gridColumn: { md: 'span 2' } }}>
        <DetailItem
          icon='ri-text'
          label='Title'
          value={
            <Typography variant='h6' fontWeight={600} sx={{ lineHeight: 1.4 }}>
              {locale === 'ar' && risk.titleAr ? risk.titleAr : risk.title}
            </Typography>
          }
        />
      </Box>

      <Box sx={{ gridColumn: { md: 'span 2' } }}>
        <DetailItem
          icon='ri-text-snippet'
          label='Description'
          value={
            <Typography variant='body1' sx={{ lineHeight: 1.7, color: 'text.secondary' }}>
              {locale === 'ar' && risk.descriptionAr ? risk.descriptionAr : risk.description}
            </Typography>
          }
        />
      </Box>

      {risk.currentControls && (
        <Box sx={{ gridColumn: { md: 'span 2' } }}>
          <DetailItem
            icon='ri-shield-check-line'
            label='Current Controls'
            value={
              <Typography variant='body1' sx={{ lineHeight: 1.7, color: 'text.secondary' }}>
                {locale === 'ar' && risk.currentControlsAr ? risk.currentControlsAr : risk.currentControls}
              </Typography>
            }
          />
        </Box>
      )}

      {risk.requiredControls && (
        <Box sx={{ gridColumn: { md: 'span 2' } }}>
          <DetailItem
            icon='ri-shield-star-line'
            label='Required Controls'
            value={
              <Typography variant='body1' sx={{ lineHeight: 1.7, color: 'text.secondary' }}>
                {locale === 'ar' && risk.requiredControlsAr ? risk.requiredControlsAr : risk.requiredControls}
              </Typography>
            }
          />
        </Box>
      )}

      {/* Control Measures - Responsible Users and Departments */}
      {risk.controlMeasures && risk.controlMeasures.length > 0 && (
        <Box sx={{ gridColumn: { md: 'span 2' } }}>
          <DetailItem
            icon='ri-user-settings-line'
            label='Control Measures - Responsible Parties'
            value={
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {risk.controlMeasures.map((control: any, index: number) => (
                  <Box
                    key={control.id || index}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                      p: 1.5,
                      bgcolor: 'action.hover',
                      borderRadius: 1,
                      border: '1px solid',
                      borderColor: 'divider'
                    }}
                  >
                    <Box sx={{ minWidth: 120 }}>
                      <Typography variant='caption' sx={{ color: 'text.disabled', fontWeight: 600, display: 'block' }}>
                        Control #{index + 1}
                      </Typography>
                      <Typography variant='body2' fontWeight={500}>
                        {control.controlTypeName || 'Unknown Type'}
                      </Typography>
                    </Box>

                    <Box sx={{ flex: 1, display: 'flex', gap: 3 }}>
                      {control.responsibleUserName && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Box
                            sx={{
                              width: 24,
                              height: 24,
                              borderRadius: '50%',
                              background:
                                'linear-gradient(135deg, var(--mui-palette-primary-main), var(--mui-palette-primary-dark))',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0
                            }}
                          >
                            <Typography sx={{ color: '#fff', fontSize: '0.6rem', fontWeight: 700, lineHeight: 1 }}>
                              {control.responsibleUserName?.charAt(0)?.toUpperCase() || '?'}
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant='caption' sx={{ color: 'text.disabled', display: 'block' }}>
                              User
                            </Typography>
                            <Typography variant='body2' sx={{ fontSize: '0.82rem' }}>
                              {control.responsibleUserName}
                            </Typography>
                          </Box>
                        </Box>
                      )}

                      {control.responsibleDepartmentName && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <i
                            className='ri-building-line'
                            style={{ color: 'var(--mui-palette-text-disabled)', fontSize: 16 }}
                          />
                          <Box>
                            <Typography variant='caption' sx={{ color: 'text.disabled', display: 'block' }}>
                              Department
                            </Typography>
                            <Typography variant='body2' sx={{ fontSize: '0.82rem' }}>
                              {control.responsibleDepartmentName}
                            </Typography>
                          </Box>
                        </Box>
                      )}
                    </Box>
                  </Box>
                ))}
              </Box>
            }
          />
        </Box>
      )}
    </Box>
  )
}

export default OverviewSection
