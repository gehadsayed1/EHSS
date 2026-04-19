import { Typography, Box, Chip, Avatar } from '@mui/material'
import type { RiskDataType } from '@/services/riskService'
import { getRiskLifecycleStatus } from '@/utils/riskLifecycle'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'

type Props = { risk: RiskDataType; locale: string }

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
  const t = useRiskTranslations()
  const lifecycle = getRiskLifecycleStatus(risk)
  const o = t?.overview

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 6 }}>
      <DetailItem icon='ri-hashtag' label={o?.riskNumber ?? ''} value={risk.riskNumber} color='primary.main' />

      <DetailItem
        icon='ri-calendar-event-line'
        label={o?.createdDate ?? ''}
        value={new Date(risk.createdAt).toLocaleString(locale)}
      />

      <DetailItem
        icon='ri-error-warning-line'
        label={o?.hazardType ?? ''}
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
        label={o?.status ?? ''}
        value={
          <Chip
            label={`${lifecycle.statusColor} ${lifecycle.statusName}`}
            size='small'
            variant='outlined'
            sx={{ fontWeight: 600, borderRadius: '4px' }}
          />
        }
      />

      <DetailItem icon='ri-user-follow-line' label={o?.createdBy ?? ''} value={risk.createdByName} />
      <DetailItem icon='ri-shield-user-line' label={o?.riskOwner ?? ''} value={risk.riskOwnerName} />
      <DetailItem
        icon='ri-map-pin-line'
        label={o?.location ?? ''}
        value={risk.locationName || t?.common?.notSpecified}
      />
      <DetailItem icon='ri-building-line' label={o?.department ?? ''} value={risk.departmentName} />
      <DetailItem
        icon='ri-settings-3-line'
        label={o?.activity ?? ''}
        value={risk.activityName || t?.common?.notSpecified}
      />

      {risk.implementationDueDate && (
        <DetailItem
          icon='ri-calendar-check-line'
          label={o?.implementationDueDate ?? ''}
          value={new Date(risk.implementationDueDate).toLocaleDateString(locale)}
        />
      )}

      {risk.implementedAt && (
        <DetailItem
          icon='ri-checkbox-circle-line'
          label={o?.implementedDate ?? ''}
          value={new Date(risk.implementedAt).toLocaleDateString(locale)}
        />
      )}

      <Box sx={{ gridColumn: { md: 'span 2' } }}>
        <DetailItem
          icon='ri-text'
          label={o?.title ?? ''}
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
          label={o?.description ?? ''}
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
            label={o?.currentControls ?? ''}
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
            label={o?.requiredControls ?? ''}
            value={
              <Typography variant='body1' sx={{ lineHeight: 1.7, color: 'text.secondary' }}>
                {locale === 'ar' && risk.requiredControlsAr ? risk.requiredControlsAr : risk.requiredControls}
              </Typography>
            }
          />
        </Box>
      )}

      {risk.controlMeasures && risk.controlMeasures.length > 0 && (
        <Box sx={{ gridColumn: { md: 'span 2' } }}>
          <DetailItem
            icon='ri-user-settings-line'
            label={o?.controlMeasuresParties ?? ''}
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
                        {o?.controlNumber?.replace('{number}', String(index + 1))}
                      </Typography>
                      <Typography variant='body2' fontWeight={500}>
                        {control.controlTypeName || t?.common?.unknown}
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
                              {o?.user}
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
                              {o?.department2}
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
