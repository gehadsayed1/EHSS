'use client'

import { Box, Typography, Tooltip } from '@mui/material'

import {
  calcRiskScore,
  calcRiskLevel,
  getRiskLevelLabel,
  LIKELIHOOD_OPTIONS,
  SEVERITY_OPTIONS
} from '@/utils/riskCalculation'
import { RiskLevel } from '@/types/risk/enums'
import type { RiskAssessmentResponse } from '@/services/riskAssessmentService'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'

// CSS-variable-based bg per level (lighter variants for cells, solid for selected)
const CELL_BG: Record<RiskLevel, string> = {
  [RiskLevel.Low]: 'var(--mui-palette-success-lighter)',
  [RiskLevel.Medium]: 'var(--mui-palette-warning-lighter)',
  [RiskLevel.High]: 'var(--mui-palette-error-lighter)',
  [RiskLevel.VeryHigh]: 'var(--mui-palette-error-light)'
}

const CELL_COLOR: Record<RiskLevel, string> = {
  [RiskLevel.Low]: 'var(--mui-palette-success-dark)',
  [RiskLevel.Medium]: 'var(--mui-palette-warning-dark)',
  [RiskLevel.High]: 'var(--mui-palette-error-dark)',
  [RiskLevel.VeryHigh]: 'var(--mui-palette-error-dark)'
}

const SELECTED_BORDER: Record<RiskLevel, string> = {
  [RiskLevel.Low]: 'var(--mui-palette-success-main)',
  [RiskLevel.Medium]: 'var(--mui-palette-warning-main)',
  [RiskLevel.High]: 'var(--mui-palette-error-main)',
  [RiskLevel.VeryHigh]: 'var(--mui-palette-error-dark)'
}

type Props = {
  onCellSelect: (likelihood: number, severity: number) => void
  selectedLikelihood?: number
  selectedSeverity?: number
  currentAssessment?: RiskAssessmentResponse | null
}

// Likelihood rows: highest first (most dangerous at top)
const LIKELIHOOD_ROWS = [...LIKELIHOOD_OPTIONS].reverse()

// Severity cols: lowest first (left to right)
const SEVERITY_COLS = [...SEVERITY_OPTIONS]

const CELL_SIZE = 52 // px — compact but readable

const RiskMatrix = ({ onCellSelect, selectedLikelihood, selectedSeverity, currentAssessment }: Props) => {
  const t = useRiskTranslations()
  const riskLevelLabels = t?.enums?.riskLevel
  const likelihoodLabels = t?.enums?.likelihood
  const severityLabels = t?.enums?.severity

  // Determine which cell to highlight:
  // currentAssessment (edit mode) takes priority over selectedLikelihood/selectedSeverity
  const highlightL = currentAssessment?.inherentLikelihood ?? selectedLikelihood
  const highlightS = currentAssessment?.inherentSeverity ?? selectedSeverity

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
        <i className='ri-grid-line' style={{ fontSize: 16, color: 'var(--mui-palette-primary-main)' }} />
        <Typography variant='subtitle2' fontWeight={700} color='text.primary'>
          {t?.assessment?.title ?? 'Risk Matrix'}
        </Typography>
        <Typography variant='caption' color='text.disabled' sx={{ ml: 0.5 }}>
          — {t?.assessment?.fields?.selectControls ?? 'click a cell to pre-fill the form'}
        </Typography>
      </Box>

      {/* Outer wrapper: Y-axis label + grid */}
      <Box sx={{ display: 'flex', gap: 0 }}>
        {/* Y-axis label */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 20,
            flexShrink: 0
          }}
        >
          <Typography
            variant='caption'
            fontWeight={600}
            color='text.secondary'
            sx={{
              writingMode: 'vertical-rl',
              transform: 'rotate(180deg)',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              fontSize: '0.65rem'
            }}
          >
            {t?.assessment?.fields?.inherentLikelihood ?? 'Likelihood'} →
          </Typography>
        </Box>

        {/* Grid + X-axis */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          {/* Row labels + cells */}
          {LIKELIHOOD_ROWS.map(lRow => (
            <Box key={lRow.value} sx={{ display: 'flex', alignItems: 'center', mb: '2px' }}>
              {/* Row label */}
              <Box sx={{ width: 72, flexShrink: 0, pr: 1, textAlign: 'right' }}>
                <Typography
                  variant='caption'
                  fontWeight={500}
                  color='text.secondary'
                  sx={{ fontSize: '0.65rem', lineHeight: 1.2, display: 'block' }}
                >
                  {likelihoodLabels?.[String(lRow.value)] ?? lRow.englishName}
                </Typography>
              </Box>

              {/* Cells */}
              {SEVERITY_COLS.map(sCol => {
                const score = calcRiskScore(lRow.value, sCol.value)
                const level = calcRiskLevel(score)
                const label = getRiskLevelLabel(level, riskLevelLabels)
                const isSelected = highlightL === lRow.value && highlightS === sCol.value

                return (
                  <Tooltip
                    key={sCol.value}
                    title={
                      <Box>
                        <Typography variant='caption' display='block'>
                          {t?.assessment?.fields?.inherentLikelihood ?? 'Likelihood'}:{' '}
                          {likelihoodLabels?.[String(lRow.value)] ?? lRow.englishName}
                        </Typography>
                        <Typography variant='caption' display='block'>
                          {t?.assessment?.fields?.inherentSeverity ?? 'Severity'}:{' '}
                          {severityLabels?.[String(sCol.value)] ?? sCol.englishName}
                        </Typography>
                        <Typography variant='caption' display='block'>
                          {t?.assessment?.fields?.score?.replace('{score}', String(score)) ?? `Score: ${score}`} —{' '}
                          {label}
                        </Typography>
                      </Box>
                    }
                    arrow
                  >
                    <Box
                      onClick={() => onCellSelect(lRow.value, sCol.value)}
                      sx={{
                        width: CELL_SIZE,
                        height: CELL_SIZE,
                        flexShrink: 0,
                        mr: '2px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        borderRadius: '4px',
                        bgcolor: CELL_BG[level],
                        color: CELL_COLOR[level],
                        border: isSelected ? `2.5px solid ${SELECTED_BORDER[level]}` : '2px solid transparent',
                        boxShadow: isSelected ? `0 0 0 2px ${SELECTED_BORDER[level]}40` : 'none',
                        transform: isSelected ? 'scale(1.08)' : 'scale(1)',
                        transition: 'all 0.15s ease',
                        '&:hover': {
                          filter: 'brightness(0.92)',
                          transform: 'scale(1.06)',
                          zIndex: 1,
                          position: 'relative'
                        }
                      }}
                    >
                      <Typography
                        variant='caption'
                        fontWeight={isSelected ? 800 : 600}
                        sx={{ fontSize: '0.6rem', lineHeight: 1.1, textAlign: 'center', userSelect: 'none' }}
                      >
                        {label}
                        <br />
                        <span style={{ fontSize: '0.55rem', opacity: 0.8 }}>{score}</span>
                      </Typography>
                    </Box>
                  </Tooltip>
                )
              })}
            </Box>
          ))}

          {/* X-axis labels */}
          <Box sx={{ display: 'flex', mt: '4px', ml: '74px' }}>
            {SEVERITY_COLS.map(sCol => (
              <Box key={sCol.value} sx={{ width: CELL_SIZE, mr: '2px', flexShrink: 0, textAlign: 'center' }}>
                <Typography
                  variant='caption'
                  color='text.secondary'
                  fontWeight={500}
                  sx={{ fontSize: '0.6rem', lineHeight: 1.2, display: 'block' }}
                >
                  {severityLabels?.[String(sCol.value)] ?? sCol.englishName}
                </Typography>
              </Box>
            ))}
          </Box>

          {/* X-axis title */}
          <Typography
            variant='caption'
            fontWeight={600}
            color='text.secondary'
            sx={{
              display: 'block',
              textAlign: 'center',
              mt: 0.5,
              ml: '74px',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              fontSize: '0.65rem'
            }}
          >
            {t?.assessment?.fields?.inherentSeverity ?? 'Severity'} →
          </Typography>
        </Box>
      </Box>

      {/* Legend */}
      <Box sx={{ display: 'flex', gap: 1.5, mt: 2, flexWrap: 'wrap' }}>
        {([RiskLevel.Low, RiskLevel.Medium, RiskLevel.High, RiskLevel.VeryHigh] as RiskLevel[]).map(lvl => (
          <Box key={lvl} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Box
              sx={{
                width: 10,
                height: 10,
                borderRadius: '2px',
                bgcolor: CELL_BG[lvl],
                border: `1px solid ${CELL_COLOR[lvl]}`
              }}
            />
            <Typography variant='caption' color='text.secondary' sx={{ fontSize: '0.65rem' }}>
              {getRiskLevelLabel(lvl, riskLevelLabels)}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  )
}

export default RiskMatrix
