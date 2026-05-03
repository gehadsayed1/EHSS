'use client'

/**
 * NioshResultCard.tsx
 *
 * Displays the NIOSH calculation result using the REAL API response shape:
 *   li              → Lifting Index
 *   rwl             → Recommended Weight Limit
 *   lRiskStatus     → 1=Acceptable, 2=ModerateRisk, 3=HighRisk
 *   riskStatusName  → Human-readable risk label
 *   riskMessage     → Contextual message from backend
 *   warnings        → Array of warning strings
 */

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Alert from '@mui/material/Alert'
import Chip from '@mui/material/Chip'
import Divider from '@mui/material/Divider'
import { useDictionary } from '@/contexts/DictionaryContext'
import type { NioshCalculateResult } from '@/services/nioshService'

// ─── Helpers ──────────────────────────────────────────────────────────────────

type Severity = 'success' | 'warning' | 'error'

/**
 * Map lRiskStatus to MUI severity.
 * 1 = Acceptable → success
 * 2 = ModerateRisk → warning
 * 3 = HighRisk → error
 * null/undefined → error (unknown)
 */
function getSeverity(lRiskStatus: number | null | undefined): Severity {
  if (lRiskStatus === 1) return 'success'
  if (lRiskStatus === 2) return 'warning'
  if (lRiskStatus === 3) return 'error'
  // Fallback: derive from LI if lRiskStatus is missing
  return 'error'
}

/**
 * Also derive severity from LI as a fallback when lRiskStatus is absent.
 */
function getSeverityFromLI(li: number | null | undefined, lRiskStatus: number | null | undefined): Severity {
  if (lRiskStatus != null) return getSeverity(lRiskStatus)
  if (li == null) return 'error'
  if (li < 1) return 'success'
  if (li <= 3) return 'warning'
  return 'error'
}

function getChipColor(severity: Severity): 'success' | 'warning' | 'error' {
  return severity
}

function getIcon(severity: Severity): string {
  if (severity === 'success') return 'ri-checkbox-circle-fill'
  if (severity === 'warning') return 'ri-alert-fill'
  return 'ri-error-warning-fill'
}

/** Safe toFixed — returns '—' when value is null/undefined/NaN */
function safeFixed(value: number | null | undefined, decimals: number): string {
  if (value == null || isNaN(value)) return '—'
  return value.toFixed(decimals)
}

// ─── Component ────────────────────────────────────────────────────────────────

interface NioshResultCardProps {
  result: NioshCalculateResult
}

const NioshResultCard = ({ result }: NioshResultCardProps) => {
  const dict = useDictionary()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const t = (dict as any)?.niosh

  // Real field names from the API
  const { li, rwl, lRiskStatus, riskStatusName, riskMessage, warnings } = result

  const severity = getSeverityFromLI(li, lRiskStatus)
  const chipColor = getChipColor(severity)
  const icon = getIcon(severity)

  // Use backend riskMessage if available, otherwise fall back to translations
  const alertText =
    riskMessage ??
    (severity === 'success'
      ? (t?.result?.alertSafe ?? 'This lifting task is within safe limits.')
      : severity === 'warning'
        ? (t?.result?.alertModerate ?? 'This lifting task poses a moderate risk. Consider ergonomic improvements.')
        : (t?.result?.alertHigh ?? 'This lifting task poses a high risk of musculoskeletal injury.'))

  // Risk label: prefer backend name, fall back to translations
  const riskLabel =
    riskStatusName ??
    (severity === 'success'
      ? (t?.result?.safe ?? 'Acceptable')
      : severity === 'warning'
        ? (t?.result?.moderate ?? 'Moderate Risk')
        : (t?.result?.high ?? 'High Risk'))

  return (
    <Card
      elevation={0}
      sx={{
        border: '2px solid',
        borderColor: `${severity}.main`,
        borderRadius: '14px',
        overflow: 'hidden',
        bgcolor: theme =>
          theme.palette.mode === 'dark'
            ? `rgba(var(--mui-palette-${severity}-mainChannel) / 0.08)`
            : `${severity}.lighter`
      }}
    >
      {/* ── Header ── */}
      <Box
        sx={{
          px: 2.5,
          py: 1.5,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid',
          borderColor: `${severity}.light`
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <i className={icon} style={{ fontSize: 20, color: `var(--mui-palette-${severity}-main)` }} />
          <Typography variant='subtitle1' fontWeight={700} color={`${severity}.main`}>
            {t?.result?.title ?? 'Calculation Result'}
          </Typography>
        </Box>
        <Chip
          label={riskLabel}
          color={chipColor}
          size='small'
          icon={<i className={icon} style={{ fontSize: 12 }} />}
          sx={{ fontWeight: 700, fontSize: '0.75rem' }}
        />
      </Box>

      <CardContent sx={{ p: 2.5 }}>
        {/* ── Metrics row ── */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr 1fr', sm: '1fr 1fr 1fr' },
            gap: 2,
            mb: 2
          }}
        >
          {/* Lifting Index */}
          <Box
            sx={{
              textAlign: 'center',
              p: 1.5,
              borderRadius: '10px',
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider'
            }}
          >
            <Typography variant='h4' fontWeight={800} color={`${severity}.main`} sx={{ lineHeight: 1.1 }}>
              {safeFixed(li, 2)}
            </Typography>
            <Typography variant='caption' color='text.secondary' fontWeight={600} display='block' sx={{ mt: 0.5 }}>
              {t?.result?.liftingIndex ?? 'Lifting Index (LI)'}
            </Typography>
          </Box>

          {/* Recommended Weight Limit */}
          <Box
            sx={{
              textAlign: 'center',
              p: 1.5,
              borderRadius: '10px',
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider'
            }}
          >
            <Typography variant='h4' fontWeight={800} color='primary.main' sx={{ lineHeight: 1.1 }}>
              {safeFixed(rwl, 2)}
            </Typography>
            <Typography variant='caption' color='text.secondary' fontWeight={600} display='block' sx={{ mt: 0.5 }}>
              {t?.result?.rwl ?? 'RWL (kg)'}
            </Typography>
          </Box>

          {/* Risk Status */}
          <Box
            sx={{
              textAlign: 'center',
              p: 1.5,
              borderRadius: '10px',
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
              gridColumn: { xs: '1 / -1', sm: 'auto' }
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'center', mb: 0.5 }}>
              <i className={icon} style={{ fontSize: 28, color: `var(--mui-palette-${severity}-main)` }} />
            </Box>
            <Typography variant='caption' color='text.secondary' fontWeight={600} display='block'>
              {t?.result?.riskLevel ?? 'Risk Level'}
            </Typography>
            <Typography variant='caption' color={`${severity}.main`} fontWeight={700} display='block'>
              {riskLabel}
            </Typography>
          </Box>
        </Box>

        <Divider sx={{ mb: 2 }} />

        {/* ── Risk message from backend ── */}
        <Alert
          severity={severity}
          icon={<i className={icon} style={{ fontSize: 18 }} />}
          sx={{ borderRadius: '10px', '& .MuiAlert-message': { fontSize: '0.85rem' } }}
        >
          {alertText}
        </Alert>

        {/* ── Warnings from backend ── */}
        {warnings && warnings.length > 0 && (
          <Box sx={{ mt: 1.5, display: 'flex', flexDirection: 'column', gap: 0.75 }}>
            {warnings.map((w, i) => (
              <Alert
                key={i}
                severity='warning'
                icon={<i className='ri-alert-line' style={{ fontSize: 16 }} />}
                sx={{ borderRadius: '8px', py: 0.5, '& .MuiAlert-message': { fontSize: '0.8rem' } }}
              >
                {w}
              </Alert>
            ))}
          </Box>
        )}
      </CardContent>
    </Card>
  )
}

export default NioshResultCard
