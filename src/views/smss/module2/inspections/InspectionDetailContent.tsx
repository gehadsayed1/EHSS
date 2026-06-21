'use client'

import { useMemo } from 'react'

import { useParams } from 'next/navigation'

import { Box, Typography, Chip, Card, CardContent, Grid, Stack, Button } from '@mui/material'
import { alpha, useTheme } from '@mui/material/styles'
import { InspectionPanel, Form, MapPin, Building2, User, Info, Calendar, PenLine } from 'lucide-react'

import { useInspectionTranslations } from '@/hooks/useInspectionTranslations'
import { useLocale } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import { useInspectionDetail } from './InspectionDetailContext'
import type { InspectionDataType } from '@/services/operations-safety-services/inspections'

const InfoItem = ({
  icon,
  label,
  value
}: {
  icon: React.ReactNode
  label: string
  value: string | React.ReactNode
}) => (
  <Grid size={{ xs: 12, sm: 6, md: 4 }}>
    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
      <Box sx={{ color: 'primary.main', mt: 0.5 }}>{icon}</Box>
      <Box sx={{ flex: 1 }}>
        <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mb: 0.5 }}>
          {label}
        </Typography>
        <Typography variant='body2' color='text.primary' component='div'>
          {value}
        </Typography>
      </Box>
    </Box>
  </Grid>
)

const parseSig = (v: string | null | undefined): string | null => {
  if (!v) return null
  let result: string

  try { result = JSON.parse(v) } catch { result = v }
  
return result.startsWith('data:image/') ? result : null
}

const InspectionDetailContent = () => {
  const { locale } = useParams()
  const { lang } = useParams()
  const isAr = lang === 'ar'
  const theme = useTheme()

  const t = useInspectionTranslations()

  const { inspection, departments, templates, inspectionTypes } = useInspectionDetail()

  // Build lookup maps for locale-aware name resolution (same as risk module)
  const deptMap = useMemo(() => new Map(departments.map(d => [d.id, d])), [departments])
  const templateMap = useMemo(() => new Map(templates.map(t => [t.id, t])), [templates])
  const inspectionTypeMap = useMemo(() => new Map(inspectionTypes.map(t => [t.id.toString(), t])), [inspectionTypes])

  const resolveName = (
    id: string | null | undefined,
    fallback: string | null | undefined,
    map: Map<string, { name: string; nameAr?: string }>
  ) => {
    if (id) {
      const entry = map.get(id)

      if (entry) {
        return isAr ? entry.nameAr || entry.name : entry.name
      }
    }

    
return fallback ?? t?.common?.notSpecified ?? '—'
  }

  // Arabic-only detection function (same as risk module)
  const isArabicOnly = (s: string | null | undefined) => !!s && /[\u0600-\u06FF]/.test(s) && !/[A-Za-z]/.test(s)

  // Template name resolution using both templates and inspection types
  const resolveTemplateName = (templateId: string | null, fallbackName: string | null) => {
    if (!templateId) return fallbackName ?? '—'

    // First try to find in templates
    const template = templateMap.get(templateId)

    if (template) {
      return isAr ? template.nameAr || template.name : template.name
    }

    // Fallback to inspection types if template not found
    const inspectionType = inspectionTypeMap.get(templateId)

    if (inspectionType) {
      return isAr ? inspectionType.nameAr || inspectionType.name : inspectionType.name
    }

    // Final fallback
    return fallbackName ?? '—'
  }

  if (!inspection) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <Typography>{t?.detail?.loading ?? 'Loading...'}</Typography>
      </Box>
    )
  }

  return (
    <Card>
      <CardContent>
        <Stack spacing={4}>
          <Typography variant='h6' fontWeight={600}>
            {t?.detail?.tabs?.overview || 'Overview'}
          </Typography>

          <Box sx={{ px: 3, py: 5, bgcolor: 'background.paper' }}>
            <Grid container spacing={4}>
              <InfoItem
                icon={<Form size={20} />}
                label={t?.table?.fields?.type || 'Type'}
                value={resolveTemplateName(inspection.templateId, inspection.templateName)}
              />
              <InfoItem
                icon={<MapPin size={20} />}
                label={t?.table?.fields?.location || 'Location'}
                value={(() => {
                  // Prioritize Arabic name from API when in Arabic locale
                  let locationValue = isAr ? inspection.locationAr || inspection.location : inspection.location

                  // Hide Arabic-only text on English locale (same as risk module)
                  if (!isAr && isArabicOnly(locationValue)) {
                    return t?.common?.notSpecified ?? '—'
                  }

                  
return locationValue || (t?.common?.notSpecified ?? '—')
                })()}
              />
              <InfoItem
                icon={<Building2 size={20} />}
                label={t?.table?.fields?.department || 'Department'}
                value={(() => {
                  // First try to resolve from lookup maps
                  if (inspection.departmentId) {
                    const dept = deptMap.get(inspection.departmentId)

                    if (dept) {
                      return isAr ? dept.nameAr || dept.name : dept.name
                    }
                  }

                  // Fallback to API data with proper locale handling
                  if (isAr && inspection.departmentNameAr) {
                    return inspection.departmentNameAr
                  }

                  // Use English API name, but hide Arabic-only text on English locale
                  let fallbackName = inspection.departmentName

                  if (!isAr && isArabicOnly(fallbackName)) {
                    return t?.common?.notSpecified ?? '—'
                  }

                  return fallbackName || (t?.common?.notSpecified ?? '—')
                })()}
              />
              <InfoItem
                icon={<User size={20} />}
                label={t?.table?.fields?.inspector || 'Inspector'}
                value={isAr && inspection.inspectorNameAr ? inspection.inspectorNameAr : inspection.inspectorName}
              />
              <InfoItem
                icon={<Calendar size={20} />}
                label={t?.table?.fields?.date || 'Date'}
                value={new Date(inspection.scheduledDate).toLocaleString(isAr ? 'ar-EG' : 'en-EG', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: true
                })}
              />
              <InfoItem
                icon={<Info size={20} />}
                label={t?.form?.fields?.status || 'Status'}
                value={isAr && inspection.statusNameAr ? inspection.statusNameAr : inspection.statusName}
              />
              <InfoItem
                icon={<PenLine size={20} />}
                label={t?.detail?.signature ?? 'Inspector Signature'}
                value={
                  inspection.isInspectorSigned && parseSig(inspection.inspectorSignature) ? (
                    <Box
                      sx={{
                        p: 1,
                        borderRadius: 1.5,
                        bgcolor: '#fff',
                        border: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
                        lineHeight: 0,
                        overflow: 'hidden',
                        display: 'inline-block'
                      }}
                    >
                      <img
                        src={parseSig(inspection.inspectorSignature) ?? undefined}
                        alt='signature'
                        style={{
                          maxWidth: '100%',
                          height: 'auto',
                          maxHeight: 56,
                          display: 'block',
                        }}
                      />
                    </Box>
                  ) : (
                    <Typography variant='body2' color='text.secondary' component='span'>
                      {t?.detail?.notSigned ?? 'Not signed'}
                    </Typography>
                  )
                }
              />
            </Grid>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  )
}

export default InspectionDetailContent
