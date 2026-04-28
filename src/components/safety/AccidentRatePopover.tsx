'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'

// MUI Imports
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import Divider from '@mui/material/Divider'
import Fade from '@mui/material/Fade'
import { alpha } from '@mui/material/styles'

// Type Imports
import type { Locale } from '@configs/i18n'

// Hook Imports
import { useSettings } from '@core/hooks/useSettings'
import { useAccidentRate, normalizeWorkHours } from './useAccidentRate'
import type { AccidentRateResult } from './useAccidentRate'

// Component Imports
import { SEVERITY_CONFIGS } from './severity'

interface AccidentRatePopoverProps {
  onResultChange?: (result: AccidentRateResult | null) => void
}

const AccidentRatePopover = ({ onResultChange }: AccidentRatePopoverProps) => {
  // States
  const [accidents, setAccidents] = useState('')
  const [workHours, setWorkHours] = useState('')
  const [displayRate, setDisplayRate] = useState(0)

  // Hooks
  const { lang: locale } = useParams()
  const { settings } = useSettings()
  const { loading, error, result, calculate, reset } = useAccidentRate()

  const isArabic = locale === 'ar'

  // Animated counter effect
  useEffect(() => {
    if (result) {
      let start = 0
      const end = result.frequencyRate
      const duration = 1000
      const increment = end / (duration / 16)

      const timer = setInterval(() => {
        start += increment
        if (start >= end) {
          setDisplayRate(end)
          clearInterval(timer)
        } else {
          setDisplayRate(start)
        }
      }, 16)

      return () => clearInterval(timer)
    }
  }, [result])

  // Notify parent of result changes
  useEffect(() => {
    onResultChange?.(result)
  }, [result, onResultChange])

  const handleCalculate = async () => {
    if (!accidents || !workHours) return

    // User enters 5 (meaning 5 million) → we send 5,000,000 to API
    const hoursInActual = parseFloat(workHours) * 1_000_000

    try {
      await calculate({
        numberOfAccidents: parseInt(accidents),
        totalWorkHours: hoursInActual
      })
    } catch (err) {
      // Error handled by hook
    }
  }

  const handleReset = () => {
    setAccidents('')
    setWorkHours('')
    setDisplayRate(0)
    reset()
  }

  const severityConfig = result ? SEVERITY_CONFIGS[result.severity] : null

  return (
    <Paper
      className={settings.skin === 'bordered' ? 'border shadow-none' : 'shadow-lg'}
      sx={{ width: { xs: '100%', sm: 400 }, maxHeight: 600, overflow: 'auto' }}
    >
      <Box className='p-4'>
        {/* Header */}
        <Box className='flex items-center gap-2 mb-4'>
          <i className='ri-calculator-line text-2xl' />
          <Typography variant='h6' className='flex-1'>
            {isArabic ? 'حاسبة معدل الحوادث' : 'Accident Rate Calculator'}
          </Typography>
        </Box>

        <Divider className='mb-4' />

        {/* Input Form */}
        {!result ? (
          <Fade in={!result} timeout={200}>
            <Box className='flex flex-col gap-4'>
              <TextField
                fullWidth
                type='number'
                label={isArabic ? 'عدد الحوادث' : 'Number of Accidents'}
                value={accidents}
                onChange={e => setAccidents(e.target.value)}
                disabled={loading}
                inputProps={{ min: 0 }}
              />

              <TextField
                fullWidth
                type='number'
                label={isArabic ? 'ساعات العمل (بالملايين)' : 'Work Hours (Millions)'}
                value={workHours}
                onChange={e => setWorkHours(e.target.value)}
                disabled={loading}
                placeholder={isArabic ? '180' : '180'}
                inputProps={{ min: 0, step: 0.1 }}
              />

              {error && (
                <Alert severity='error' className='mt-2'>
                  {error}
                </Alert>
              )}

              <Button
                fullWidth
                variant='contained'
                onClick={handleCalculate}
                disabled={loading || !accidents || !workHours}
                startIcon={loading ? <CircularProgress size={20} /> : <i className='ri-calculator-line' />}
              >
                {loading ? (isArabic ? 'جاري الحساب...' : 'Calculating...') : isArabic ? 'احسب' : 'Calculate'}
              </Button>
            </Box>
          </Fade>
        ) : (
          <Fade in={!!result} timeout={300}>
            <Box className='flex flex-col gap-4'>
              {/* Frequency Rate Display */}
              <Box
                sx={{
                  p: 3,
                  borderRadius: 2,
                  bgcolor: theme => alpha(theme.palette[severityConfig!.color].main, 0.1),
                  border: theme => `2px solid ${theme.palette[severityConfig!.color].main}`,
                  textAlign: 'center',
                  transition: 'all 0.3s ease'
                }}
              >
                <Typography variant='caption' color='text.secondary' className='mb-1'>
                  {isArabic ? 'معدل التكرار' : 'Frequency Rate'}
                </Typography>
                <Typography
                  variant='h3'
                  color={severityConfig!.color}
                  className='font-bold flex items-center justify-center gap-2'
                  sx={{
                    transition: 'transform 0.3s ease',
                    '&:hover': { transform: 'scale(1.05)' }
                  }}
                >
                  {displayRate.toFixed(2)}
                  <span className='text-3xl'>{severityConfig!.emoji}</span>
                </Typography>
              </Box>

              {/* Interpretation */}
              <Alert
                severity={severityConfig!.color}
                icon={<i className={severityConfig!.icon} />}
                sx={{
                  animation:
                    severityConfig!.animation === 'pulse'
                      ? 'pulse 2s ease-in-out infinite'
                      : severityConfig!.animation === 'blink'
                        ? 'blink 1s ease-in-out infinite'
                        : 'none',
                  '@keyframes pulse': {
                    '0%, 100%': { opacity: 1 },
                    '50%': { opacity: 0.7 }
                  },
                  '@keyframes blink': {
                    '0%, 100%': { opacity: 1 },
                    '50%': { opacity: 0.5 }
                  }
                }}
              >
                <Typography variant='body2' className='font-medium'>
                  {isArabic ? result.interpretationAr : result.interpretation}
                </Typography>
              </Alert>

              {/* Warnings */}
              {((result.warnings && result.warnings.length > 0) ||
                (result.warningsAr && result.warningsAr.length > 0)) && (
                <Box>
                  {(isArabic ? result.warningsAr : result.warnings)?.map((warning, index) => (
                    <Alert key={index} severity='warning' className='mb-2'>
                      {warning}
                    </Alert>
                  ))}
                </Box>
              )}

              {/* Reset Button */}
              <Button fullWidth variant='outlined' onClick={handleReset} startIcon={<i className='ri-refresh-line' />}>
                {isArabic ? 'حساب جديد' : 'New Calculation'}
              </Button>
            </Box>
          </Fade>
        )}
      </Box>
    </Paper>
  )
}

export default AccidentRatePopover
