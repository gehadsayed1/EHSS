'use client'

import { Box, Typography, Grid, Card, CardContent, Stack } from '@mui/material'
import { alpha, useTheme } from '@mui/material/styles'
import { MapPin, User, Calendar, FileText, Info } from 'lucide-react'
import { useParams } from 'next/navigation'
import { useCaseDetail } from './EnvironmentalCaseDetailContext'
import CaseStatusBadge from '../components/CaseStatusBadge'
import { useEnvironmentalTranslations } from '@/hooks/useEnvironmentalTranslations'

// ─── Shared DetailItem — identical pattern to risk management OverviewSection ─

const DetailItem = ({
  icon,
  label,
  value,
  color = 'success'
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
        background: `linear-gradient(135deg, var(--mui-palette-${color}-light), var(--mui-palette-${color}-dark))`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        boxShadow: `0 4px 12px rgba(var(--mui-palette-${color}-mainChannel) / 0.35)`
      }}
    >
      <i className={icon} style={{ fontSize: 18, color: 'white' }} />
    </Box>
    <Box sx={{ flex: 1, minWidth: 0 }}>
      <Typography
        variant='caption'
        sx={{ color: 'text.disabled', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.5px' }}
      >
        {label}
      </Typography>
      <Box sx={{ mt: 0.5 }}>
        {typeof value === 'string' ? (
          <Typography variant='body1' fontWeight={500}>
            {value}
          </Typography>
        ) : (
          value
        )}
      </Box>
    </Box>
  </Box>
)

const CaseOverviewContent = () => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const { caseData: c } = useCaseDetail()
  const t = useEnvironmentalTranslations()
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'

  if (!c) return null

  const ov = t.detail.overview

  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
      <CardContent>
        <Stack spacing={4}>
          <Typography variant='h6' fontWeight={600}>
            {ov.title}
          </Typography>

          {/* ── Core fields grid — matches risk management DetailItem pattern ── */}
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 4 }}>
            <DetailItem
              icon='ri-price-tag-3-line'
              label={ov.fields.caseType}
              value={isAr ? c.caseTypeNameAr : c.caseTypeName}
            />
            <DetailItem
              icon='ri-file-list-3-line'
              label={ov.fields.template}
              value={isAr ? c.templateNameAr : c.templateName}
            />
            <DetailItem
              icon='ri-map-pin-line'
              label={ov.fields.location}
              value={isAr ? c.locationAr || c.location : c.location}
            />
            <DetailItem icon='ri-user-star-line' label={ov.fields.specialist} value={c.createdByName ?? '—'} />
            <DetailItem
              icon='ri-calendar-event-line'
              label={ov.fields.created}
              value={new Date(c.createdAt).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            />
            <DetailItem
              icon='ri-flashlight-line'
              label={ov.fields.status}
              value={<CaseStatusBadge status={c.status} statusName={c.statusName} size='small' />}
            />

            {/* Description — full width */}
            <Box sx={{ gridColumn: { md: 'span 2' } }}>
              <DetailItem
                icon='ri-text-snippet'
                label={ov.fields.description}
                value={
                  <Typography variant='body1' sx={{ lineHeight: 1.7, color: 'text.secondary' }}>
                    {isAr ? c.descriptionAr || c.description : c.description}
                  </Typography>
                }
              />
            </Box>
          </Box>

          {/* ── Closure info — status 1 = Closed per API ── */}
          {c.status === 1 && c.signedAt && (
            <Box
              sx={{
                p: 2,
                bgcolor: alpha(theme.palette.background.paper, isDark ? 0.5 : 1),
                border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
                borderRadius: '10px'
              }}
            >
              <Typography variant='caption' color='text.secondary'>
                {ov.closedOn}{' '}
                <strong>
                  {new Date(c.signedAt).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </strong>
                {c.createdByName && (
                  <>
                    {' '}
                    {ov.closedBy} <strong>{c.createdByName}</strong>
                  </>
                )}
              </Typography>
            </Box>
          )}

          {/* ── Closure signature — API field: "signature" ── */}
          {c.status === 1 && c.signature && (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 2.5,
                px: 2.5,
                py: 2,
                borderRadius: 2,
                bgcolor: alpha(theme.palette.background.paper, isDark ? 0.5 : 1),
                border: `1px solid ${alpha(theme.palette.divider, 0.6)}`
              }}
            >
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  bgcolor: alpha(theme.palette.success.main, 0.1),
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  mt: 0.25
                }}
              >
                <i className='ri-pen-nib-line' style={{ fontSize: 17, color: theme.palette.success.main }} />
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                  variant='caption'
                  sx={{
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    fontSize: '0.65rem',
                    color: 'text.disabled',
                    display: 'block',
                    mb: 1
                  }}
                >
                  {t.closeCase.dialogTitle}
                </Typography>
                <Box
                  sx={{
                    display: 'inline-block',
                    p: 1.5,
                    borderRadius: 1.5,
                    bgcolor: '#fff',
                    border: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
                    lineHeight: 0
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={c.signature}
                    alt='Closure signature'
                    style={{ maxHeight: 72, maxWidth: 220, display: 'block', objectFit: 'contain' }}
                  />
                </Box>
                {c.signedAt && (
                  <Typography
                    variant='caption'
                    color='text.disabled'
                    sx={{ display: 'block', mt: 0.75, fontSize: '0.7rem' }}
                  >
                    {new Date(c.signedAt).toLocaleString(isAr ? 'ar-EG' : 'en-US')}
                  </Typography>
                )}
              </Box>
            </Box>
          )}
        </Stack>
      </CardContent>
    </Card>
  )
}

export default CaseOverviewContent
