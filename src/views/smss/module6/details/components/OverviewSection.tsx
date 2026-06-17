import { useMemo } from 'react'

import { Typography, Box, Chip, Avatar, Divider, Grid } from '@mui/material'
import { alpha, useTheme } from '@mui/material/styles'

import type { RiskDataType } from '@/services/riskService'
import { getRiskLifecycleStatus } from '@/utils/riskLifecycle'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import { getControlTypeName } from '@/constants/controlTypes'
import { useLocale } from '@/app/[lang]/(modules)/risk-management/_context/LocaleContext'
import { useRiskDetail } from '../RiskDetailContext'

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
        width: 40,
        height: 40,
        borderRadius: '14px',
        background: 'linear-gradient(135deg, var(--mui-palette-primary-light), var(--mui-palette-primary-dark))',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        boxShadow: '0 4px 12px rgba(var(--mui-palette-primary-mainChannel) / 0.35)'
      }}
    >
      <i className={icon} style={{ fontSize: 18, color: 'white' }} />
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
  const isAr = locale === 'ar'
  const { departments, users, sites, activities } = useRiskDetail()

  const statusLabels: Partial<Record<import('@/types/risk/enums').RiskStatus, string>> = {
    0: t?.enums?.riskStatus?.['0'],
    1: t?.enums?.riskStatus?.['1'],
    2: t?.enums?.riskStatus?.['2'],
    3: t?.enums?.riskStatus?.['3']
  }

  const lifecycle = getRiskLifecycleStatus(risk, statusLabels)
  const o = t?.overview

  // Build lookup maps for locale-aware name resolution
  const deptMap = useMemo(() => new Map(departments.map(d => [d.id, d])), [departments])
  const siteMap = useMemo(() => new Map(sites.map(s => [s.id, s])), [sites])
  const userMap = useMemo(() => new Map(users.map(u => [u.id, u])), [users])
  const actMap = useMemo(() => new Map(activities.map(a => [String(a.id), a])), [activities])

  const resolveName = (
    id: string | null | undefined,
    fallback: string | null | undefined,
    map: Map<string, { name: string; nameAr?: string }>
  ) => {
    if (id) {
      const entry = map.get(id)

      if (entry) return isAr ? entry.nameAr || entry.name : entry.name
    }

    
return fallback ?? t?.common?.notSpecified ?? '—'
  }

  const resolveUser = (id: string | null | undefined, fallback: string | null | undefined) => {
    if (id) {
      const u = userMap.get(id)

      if (u) return isAr ? u.fullNameAr || u.fullName : u.fullName
    }

    
return fallback ?? t?.common?.notSpecified ?? '—'
  }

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
            sx={{ fontWeight: 600, borderRadius: '6px' }}
          />
        }
      />

      <DetailItem
        icon='ri-user-follow-line'
        label={o?.createdBy ?? ''}
        value={resolveUser(risk.createdById, risk.createdByName)}
      />
      <DetailItem
        icon='ri-shield-user-line'
        label={o?.riskOwner ?? ''}
        value={resolveUser(risk.riskOwnerId, risk.riskOwnerName)}
      />
      <DetailItem
        icon='ri-map-pin-line'
        label={o?.location ?? ''}
        value={resolveName(risk.locationId, risk.locationName, siteMap as any)}
      />
      <DetailItem
        icon='ri-building-line'
        label={o?.department ?? ''}
        value={resolveName(risk.departmentId, risk.departmentName, deptMap as any)}
      />
      <DetailItem
        icon='ri-settings-3-line'
        label={o?.activity ?? ''}
        value={resolveName(risk.activityId != null ? String(risk.activityId) : null, risk.activityName, actMap as any)}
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
                      borderRadius: '14px',
                      border: '1.5px solid',
                      borderColor: 'divider'
                    }}
                  >
                    <Box sx={{ minWidth: 120 }}>
                      <Typography variant='caption' sx={{ color: 'text.disabled', fontWeight: 600, display: 'block' }}>
                        {o?.controlNumber?.replace('{number}', String(index + 1))}
                      </Typography>
                      <Typography variant='body2' fontWeight={500}>
                        {control.controlTypeName || getControlTypeName(control.controlType, isAr ? 'ar' : 'en')}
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
                              {resolveUser(control.responsibleUserId, control.responsibleUserName)}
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
                              {resolveName(
                                control.responsibleDepartmentId,
                                control.responsibleDepartmentName,
                                deptMap as any
                              )}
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

      {/* ── Chemical SDS Sections ── */}
      {(risk.chemicalProductIdentifier ||
        risk.chemicalHazardIdentification ||
        risk.chemicalComposition ||
        risk.chemicalFirstAid ||
        risk.chemicalFireFighting ||
        risk.chemicalAccidentalRelease ||
        risk.chemicalHandlingStorage ||
        risk.chemicalExposureControls ||
        risk.chemicalPhysicalProperties ||
        risk.chemicalStabilityReactivity ||
        risk.chemicalToxicologicalInfo ||
        risk.chemicalEcologicalInfo ||
        risk.chemicalDisposal ||
        risk.chemicalTransportInfo ||
        risk.chemicalRegulatoryInfo ||
        risk.chemicalOtherInfo) && <ChemicalSdsSections risk={risk} t={t} />}
    </Box>
  )
}

// ─── Chemical SDS Sections sub-component ─────────────────────────────────────

type SdsEntry = { key: string; value: string | null; icon: string; colorKey: string }

const SDS_DEFS: Omit<SdsEntry, 'value'>[] = [
  { key: '1', icon: 'ri-information-2-line', colorKey: 'primary' },
  { key: '2', icon: 'ri-alert-line', colorKey: 'primary' },
  { key: '3', icon: 'ri-flask-line', colorKey: 'primary' },
  { key: '4', icon: 'ri-first-aid-kit-line', colorKey: 'error' },
  { key: '5', icon: 'ri-fire-line', colorKey: 'error' },
  { key: '6', icon: 'ri-error-warning-line', colorKey: 'error' },
  { key: '7', icon: 'ri-store-2-line', colorKey: 'warning' },
  { key: '8', icon: 'ri-shield-user-line', colorKey: 'warning' },
  { key: '9', icon: 'ri-test-tube-line', colorKey: 'info' },
  { key: '10', icon: 'ri-pulse-line', colorKey: 'info' },
  { key: '11', icon: 'ri-heart-pulse-line', colorKey: 'success' },
  { key: '12', icon: 'ri-leaf-line', colorKey: 'success' },
  { key: '13', icon: 'ri-delete-bin-line', colorKey: 'secondary' },
  { key: '14', icon: 'ri-truck-line', colorKey: 'secondary' },
  { key: '15', icon: 'ri-government-line', colorKey: 'secondary' },
  { key: '16', icon: 'ri-more-line', colorKey: 'text' }
]

const ChemicalSdsSections = ({ risk, t }: { risk: RiskDataType; t: ReturnType<typeof useRiskTranslations> }) => {
  const theme = useTheme()
  const sections = t?.form?.chemical?.sections as Record<string, { title: string }> | undefined

  const entries: SdsEntry[] = [
    risk.chemicalProductIdentifier,
    risk.chemicalHazardIdentification,
    risk.chemicalComposition,
    risk.chemicalFirstAid,
    risk.chemicalFireFighting,
    risk.chemicalAccidentalRelease,
    risk.chemicalHandlingStorage,
    risk.chemicalExposureControls,
    risk.chemicalPhysicalProperties,
    risk.chemicalStabilityReactivity,
    risk.chemicalToxicologicalInfo,
    risk.chemicalEcologicalInfo,
    risk.chemicalDisposal,
    risk.chemicalTransportInfo,
    risk.chemicalRegulatoryInfo,
    risk.chemicalOtherInfo
  ]
    .map((value, i) => ({ ...SDS_DEFS[i], value }))
    .filter(s => s.value && s.value.trim() !== '')

  const getColor = (colorKey: string) => {
    if (colorKey === 'text') return theme.palette.text.secondary
    
return (
      (theme.palette[colorKey as keyof typeof theme.palette] as { main: string })?.main ?? theme.palette.primary.main
    )
  }

  return (
    <Box sx={{ gridColumn: { md: 'span 2' } }}>
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          mb: 3,
          pb: 2,
          borderBottom: '1.5px solid',
          borderColor: 'divider'
        }}
      >
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: '14px',
            background: `linear-gradient(135deg, var(--mui-palette-warning-light), var(--mui-palette-warning-dark))`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            boxShadow: `0 4px 12px rgba(var(--mui-palette-warning-mainChannel) / 0.35)`
          }}
        >
          <i className='ri-flask-line' style={{ fontSize: 18, color: 'white' }} />
        </Box>
        <Box>
          <Typography variant='h6' fontWeight={700} color='text.primary' sx={{ lineHeight: 1.2 }}>
            {t?.form?.review?.chemical ?? 'Chemical / SDS Details'}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 0.25 }}>
            {t?.form?.chemical?.sdsCompletion ?? 'SDS Information'}
          </Typography>
        </Box>
        <Chip
          label={`${entries.length} / 16`}
          size='small'
          color='warning'
          variant='tonal'
          sx={{ ml: 'auto', fontWeight: 700, fontSize: '0.72rem', borderRadius: '6px' }}
        />
      </Box>

      {/* Section cards */}
      <Grid container spacing={2}>
        {entries.map(({ key, value, icon, colorKey }) => {
          const color = getColor(colorKey)
          const numLabel = key.padStart(2, '0')
          const sectionTitle = sections?.[key]?.title ?? `Section ${key}`

          return (
            <Grid key={key} size={{ xs: 12, md: 6 }}>
              <Box
                sx={{
                  p: 2,
                  border: '1.5px solid',
                  borderColor: 'divider',
                  borderLeft: `4px solid ${color}`,
                  borderRadius: '14px',
                  bgcolor: alpha(color, 0.04),
                  height: '100%',
                  transition: 'box-shadow 0.2s, border-color 0.2s',
                  '&:hover': {
                    boxShadow: `0 2px 12px ${alpha(color, 0.15)}`,
                    borderColor: alpha(color, 0.4)
                  }
                }}
              >
                {/* Section header */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.25 }}>
                  <Chip
                    label={numLabel}
                    size='small'
                    sx={{
                      bgcolor: alpha(color, 0.12),
                      color,
                      fontWeight: 700,
                      fontSize: '0.7rem',
                      height: 22,
                      minWidth: 32,
                      flexShrink: 0,
                      borderRadius: '6px'
                    }}
                  />
                  <Box sx={{ color, display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                    <i className={icon} style={{ fontSize: 15 }} />
                  </Box>
                  <Typography
                    variant='caption'
                    fontWeight={700}
                    sx={{ color, lineHeight: 1.3, flex: 1, minWidth: 0 }}
                    noWrap
                  >
                    {sectionTitle}
                  </Typography>
                </Box>
                <Divider sx={{ mb: 1.25, borderColor: alpha(color, 0.2) }} />
                <Typography
                  variant='body2'
                  sx={{ whiteSpace: 'pre-wrap', color: 'text.secondary', fontSize: '0.82rem', lineHeight: 1.65 }}
                >
                  {value}
                </Typography>
              </Box>
            </Grid>
          )
        })}
      </Grid>
    </Box>
  )
}

export default OverviewSection
