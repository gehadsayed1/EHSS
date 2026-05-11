'use client'

import { Box, Typography, Grid, Card, CardContent, Stack } from '@mui/material'
import { MapPin, User, Calendar, FileText, Info } from 'lucide-react'
import { useParams } from 'next/navigation'
import { useCaseDetail } from './EnvironmentalCaseDetailContext'
import CaseStatusBadge from '../components/CaseStatusBadge'
import { useEnvironmentalTranslations } from '@/hooks/useEnvironmentalTranslations'

const InfoItem = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) => (
  <Grid size={{ xs: 12, sm: 6, md: 4 }}>
    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
      <Box sx={{ color: 'success.main', mt: 0.5, flexShrink: 0 }}>{icon}</Box>
      <Box sx={{ flex: 1 }}>
        <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mb: 0.5 }}>
          {label}
        </Typography>
        <Typography variant='body2' color='text.primary' fontWeight={500}>
          {value}
        </Typography>
      </Box>
    </Box>
  </Grid>
)

const CaseOverviewContent = () => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const { caseData: c } = useCaseDetail()
  const t = useEnvironmentalTranslations()

  if (!c) return null

  const ov = t.detail.overview

  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
      <CardContent>
        <Stack spacing={4}>
          <Typography variant='h6' fontWeight={600}>
            {ov.title}
          </Typography>

          <Grid container spacing={4}>
            <InfoItem
              icon={<FileText size={18} />}
              label={ov.fields.caseType}
              value={isAr ? c.caseTypeNameAr : c.caseTypeName}
            />
            <InfoItem
              icon={<FileText size={18} />}
              label={ov.fields.template}
              value={isAr ? c.templateNameAr : c.templateName}
            />
            <InfoItem
              icon={<MapPin size={18} />}
              label={ov.fields.location}
              // Data localization — select correct field by locale
              value={isAr ? c.locationAr || c.location : c.location}
            />
            <InfoItem
              icon={<User size={18} />}
              label={ov.fields.specialist}
              value={isAr ? c.safetySpecialistNameAr : c.safetySpecialistName}
            />
            <InfoItem
              icon={<Calendar size={18} />}
              label={ov.fields.created}
              value={new Date(c.createdAt).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            />
            <InfoItem
              icon={<Info size={18} />}
              label={ov.fields.status}
              value={<CaseStatusBadge status={c.status} size='small' />}
            />
          </Grid>

          {/* Description */}
          <Box>
            <Typography variant='subtitle2' fontWeight={700} sx={{ mb: 1 }}>
              {ov.fields.description}
            </Typography>
            <Typography variant='body2' color='text.secondary' sx={{ lineHeight: 1.8 }}>
              {isAr ? c.descriptionAr || c.description : c.description}
            </Typography>
          </Box>

          {/* Closure info */}
          {c.status === 2 && c.closedAt && (
            <Box sx={{ p: 2, bgcolor: 'action.hover', borderRadius: '10px' }}>
              <Typography variant='caption' color='text.secondary'>
                {ov.closedOn}{' '}
                <strong>
                  {new Date(c.closedAt).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </strong>
                {c.closedByName && (
                  <>
                    {' '}
                    {ov.closedBy} <strong>{isAr ? c.closedByNameAr || c.closedByName : c.closedByName}</strong>
                  </>
                )}
              </Typography>
            </Box>
          )}
        </Stack>
      </CardContent>
    </Card>
  )
}

export default CaseOverviewContent
