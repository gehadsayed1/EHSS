'use client'

import { useMemo } from 'react'
import { useParams } from 'next/navigation'
import { Box, Typography, Chip, Card, CardContent, Grid, Stack, Button } from '@mui/material'
import { InspectionPanel, Form, MapPin, Building2, User, Info, Calendar } from 'lucide-react'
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
        <Typography variant='body2' color='text.primary'>
          {value}
        </Typography>
      </Box>
    </Box>
  </Grid>
)

const InspectionDetailContent = () => {
  const { locale } = useParams()
  const { lang } = useParams()
  const isAr = locale === 'ar'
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
      if (entry) return isAr ? entry.nameAr || entry.name : entry.name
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
      return isAr ? (template.nameAr || template.name) : template.name
    }
    
    // Fallback to inspection types if template not found
    const inspectionType = inspectionTypeMap.get(templateId)
    if (inspectionType) {
      return isAr ? (inspectionType.nameAr || inspectionType.name) : inspectionType.name
    }
    
    // Final fallback
    return fallbackName ?? '—'
  }

  if (!inspection) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <Typography>Loading...</Typography>
      </Box>
    )
  }

  return (
    <Card>
      <CardContent>
        <Stack spacing={4}>
          <Stack direction='row' alignItems='center' justifyContent='space-between'>
            <Typography variant='h6' fontWeight={600}>
              {t?.detail?.tabs?.overview || 'Overview'}
            </Typography>
            <Button
              variant='outlined'
              startIcon={<i className='ri-download-line' />}
              onClick={() => {
                // PDF export functionality
              }}
            >
              {isAr ? 'تصدير PDF' : 'Export PDF'}
            </Button>
          </Stack>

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
                value={
                  (() => {
                    const locationValue = isAr && inspection.locationAr ? inspection.locationAr : inspection.location
                    // Hide Arabic-only text on English locale (same as risk module)
                    if (!isAr && isArabicOnly(locationValue)) {
                      return t?.common?.notSpecified ?? '—'
                    }
                    return locationValue
                  })()
                }
              />
              <InfoItem
                icon={<Building2 size={20} />}
                label={t?.table?.fields?.department || 'Department'}
                value={resolveName(inspection.departmentId, inspection.departmentName, deptMap)}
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
            </Grid>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  )
}

export default InspectionDetailContent
