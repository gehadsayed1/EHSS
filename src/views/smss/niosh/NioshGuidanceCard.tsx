'use client'

/**
 * NioshGuidanceCard.tsx
 *
 * Educational card displaying proper vs improper lifting technique image.
 * Uses Materio Card component — fully consistent with the dashboard design system.
 * Positioned on the right side of the form modal (desktop) / top (mobile).
 */

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Divider from '@mui/material/Divider'
import { useDictionary } from '@/contexts/DictionaryContext'

const NioshGuidanceCard = () => {
  const dict = useDictionary()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const t = (dict as any)?.niosh

  return (
    <Card
      elevation={0}
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: '14px',
        overflow: 'hidden',
        height: '100%',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      {/* Header */}
      <Box
        sx={{
          px: 2.5,
          py: 1.75,
          bgcolor: theme =>
            theme.palette.mode === 'dark' ? 'rgba(var(--mui-palette-primary-mainChannel) / 0.12)' : 'primary.lighter',
          borderBottom: '1px solid',
          borderColor: 'divider',
          display: 'flex',
          alignItems: 'center',
          gap: 1.25
        }}
      >
        <Box
          sx={{
            width: 32,
            height: 32,
            borderRadius: '8px',
            bgcolor: 'primary.main',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}
        >
          <i className='ri-body-scan-line' style={{ fontSize: 16, color: '#fff' }} />
        </Box>
        <Box>
          <Typography variant='subtitle2' fontWeight={700} color='primary.main'>
            {t?.guidance?.title ?? 'Lifting Technique Guide'}
          </Typography>
          <Typography variant='caption' color='text.secondary' display='block'>
            {t?.guidance?.subtitle ?? 'Proper vs Improper Lifting'}
          </Typography>
        </Box>
      </Box>

      <CardContent sx={{ p: 0, flex: 1, display: 'flex', flexDirection: 'column', '&:last-child': { pb: 0 } }}>
        {/* Image */}
        <Box
          sx={{
            position: 'relative',
            width: '100%',
            bgcolor: 'action.hover',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            minHeight: 200
          }}
        >
          <Box
            component='img'
            src='/images/NIOSH/Proper%20vs%20improper%20lifting%20techniques.png'
            alt={t?.guidance?.imageAlt ?? 'Proper vs Improper Lifting Techniques'}
            sx={{
              width: '100%',
              height: 'auto',
              maxHeight: 280,
              objectFit: 'contain',
              display: 'block'
            }}
          />
        </Box>

        <Divider />

        {/* Description */}
        <Box sx={{ px: 2.5, py: 2 }}>
          <Typography variant='body2' fontWeight={600} color='text.primary' sx={{ mb: 1 }}>
            {t?.guidance?.descriptionTitle ?? 'Why Proper Lifting Matters'}
          </Typography>
          <Typography variant='caption' color='text.secondary' display='block' sx={{ lineHeight: 1.7, mb: 1.5 }}>
            {t?.guidance?.description ??
              'Improper lifting is a leading cause of musculoskeletal disorders. The NIOSH Lifting Equation helps determine safe lifting limits to protect workers from injury.'}
          </Typography>

          <Divider sx={{ my: 1.5 }} />

          {/* Key tips */}
          <Typography
            variant='caption'
            fontWeight={700}
            color='text.secondary'
            sx={{ textTransform: 'uppercase', letterSpacing: 0.6, display: 'block', mb: 1 }}
          >
            {t?.guidance?.tipsTitle ?? 'Key Principles'}
          </Typography>
          {(
            t?.guidance?.tips ?? [
              'Keep load close to the body',
              'Bend knees, not the back',
              'Avoid twisting while lifting',
              'Use smooth, controlled movements'
            ]
          ).map((tip: string, i: number) => (
            <Box key={i} sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75, mb: 0.5 }}>
              <i
                className='ri-checkbox-circle-line'
                style={{ fontSize: 13, color: 'var(--mui-palette-success-main)', marginTop: 1, flexShrink: 0 }}
              />
              <Typography variant='caption' color='text.secondary' sx={{ lineHeight: 1.6 }}>
                {tip}
              </Typography>
            </Box>
          ))}
        </Box>

        {/* Risk level legend */}
        <Divider />
        <Box sx={{ px: 2.5, py: 1.75 }}>
          <Typography
            variant='caption'
            fontWeight={700}
            color='text.secondary'
            sx={{ textTransform: 'uppercase', letterSpacing: 0.6, display: 'block', mb: 1 }}
          >
            {t?.guidance?.riskLegendTitle ?? 'Lifting Index (LI) Guide'}
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            {[
              {
                color: 'success.main',
                bg: 'success.lighter',
                label: t?.guidance?.liSafe ?? 'LI < 1 — Safe',
                icon: 'ri-checkbox-circle-fill'
              },
              {
                color: 'warning.main',
                bg: 'warning.lighter',
                label: t?.guidance?.liModerate ?? 'LI 1–3 — Moderate Risk',
                icon: 'ri-alert-fill'
              },
              {
                color: 'error.main',
                bg: 'error.lighter',
                label: t?.guidance?.liHigh ?? 'LI > 3 — High Risk',
                icon: 'ri-error-warning-fill'
              }
            ].map(({ color, bg, label, icon }) => (
              <Box
                key={label}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.75,
                  px: 1,
                  py: 0.5,
                  borderRadius: '6px',
                  bgcolor: bg
                }}
              >
                <i className={icon} style={{ fontSize: 13, color: `var(--mui-palette-${color.replace('.', '-')})` }} />
                <Typography variant='caption' fontWeight={600} color={color}>
                  {label}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </CardContent>
    </Card>
  )
}

export default NioshGuidanceCard
