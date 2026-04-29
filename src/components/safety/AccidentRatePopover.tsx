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
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import { alpha } from '@mui/material/styles'

// Hook Imports
import { useSettings } from '@core/hooks/useSettings'
import { useAccidentRate } from './useAccidentRate'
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
  const [calculationMode, setCalculationMode] = useState<'manual' | 'auto'>('manual')
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [hoursPerDay, setHoursPerDay] = useState('8')
  const [isEditingHours, setIsEditingHours] = useState(false)

  // Hooks
  const { lang: locale } = useParams()
  const { settings } = useSettings()
  const { loading, error, result, calculate, reset } = useAccidentRate()

  const isArabic = locale === 'ar'

  // Calculate hours from date range
  useEffect(() => {
    if (calculationMode === 'auto' && fromDate && toDate && hoursPerDay && !isEditingHours) {
      const from = new Date(fromDate)
      const to = new Date(toDate)

      if (to >= from) {
        const diffTime = Math.abs(to.getTime() - from.getTime())
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
        const calculatedHours = diffDays * parseFloat(hoursPerDay)
        setWorkHours(calculatedHours.toString())
      }
    }
  }, [fromDate, toDate, hoursPerDay, calculationMode, isEditingHours])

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

    try {
      await calculate({
        numberOfAccidents: parseInt(accidents),
        totalWorkHours: parseFloat(workHours)
      })
    } catch (err) {
      // Error handled by hook
    }
  }

  const handleReset = () => {
    setAccidents('')
    setWorkHours('')
    setFromDate('')
    setToDate('')
    setHoursPerDay('8')
    setIsEditingHours(false)
    setCalculationMode('manual')
    setDisplayRate(0)
    reset()
  }

  const handleModeChange = (_: React.MouseEvent<HTMLElement>, newMode: 'manual' | 'auto' | null) => {
    if (newMode !== null) {
      setCalculationMode(newMode)
      setWorkHours('')
      setFromDate('')
      setToDate('')
      setHoursPerDay('8')
      setIsEditingHours(false)
    }
  }

  const handleWorkHoursEdit = (value: string) => {
    setWorkHours(value)
    setIsEditingHours(true)
  }

  const severityConfig = result ? SEVERITY_CONFIGS[result.severity] : null

  return (
    <Paper
      className={settings.skin === 'bordered' ? 'border shadow-none' : 'shadow-lg'}
      sx={{
        width: { xs: '100%', sm: 420 },
        maxHeight: { xs: '85vh', sm: '90vh' },
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      {/* Header - Fixed */}
      <Box className='p-4 pb-2' sx={{ flexShrink: 0 }}>
        <Box className='flex items-center gap-2 mb-2'>
          <i className='ri-calculator-line text-2xl' />
          <Typography variant='h6' className='flex-1'>
            {isArabic ? 'حاسبة معدل الحوادث' : 'Accident Rate Calculator'}
          </Typography>
        </Box>
        <Divider />
      </Box>

      {/* Scrollable Content */}
      <Box
        sx={{
          flex: 1,
          overflowY: 'auto',
          overflowX: 'hidden',
          px: 4,
          pb: 4,
          '&::-webkit-scrollbar': {
            width: '8px'
          },
          '&::-webkit-scrollbar-track': {
            background: 'transparent'
          },
          '&::-webkit-scrollbar-thumb': {
            background: theme => alpha(theme.palette.primary.main, 0.2),
            borderRadius: '4px',
            '&:hover': {
              background: theme => alpha(theme.palette.primary.main, 0.3)
            }
          }
        }}
      >
        {/* Input Form */}
        {!result ? (
          <Fade in={!result} timeout={200}>
            <Box className='flex flex-col gap-3.5'>
              <TextField
                fullWidth
                type='number'
                label={isArabic ? 'عدد الحوادث' : 'Number of Accidents'}
                value={accidents}
                onChange={e => setAccidents(e.target.value)}
                disabled={loading}
                placeholder={isArabic ? 'أدخل عدد الحوادث' : 'Enter The Accident Count'}
                inputProps={{ min: 0 }}
                size='small'
              />

              <Divider sx={{ my: 0.5 }}>
                <Typography variant='caption' color='text.secondary' sx={{ fontSize: '0.65rem' }}>
                  {isArabic ? 'طريقة حساب ساعات العمل' : 'Work Hours Method'}
                </Typography>
              </Divider>

              <ToggleButtonGroup value={calculationMode} exclusive onChange={handleModeChange} fullWidth size='small'>
                <ToggleButton value='manual' sx={{ py: 1 }}>
                  <i className='ri-edit-line' style={{ marginInlineEnd: 6, fontSize: '1rem' }} />
                  <Typography variant='caption'>{isArabic ? 'يدوي' : 'Manual'}</Typography>
                </ToggleButton>
                <ToggleButton value='auto' sx={{ py: 1 }}>
                  <i className='ri-calendar-line' style={{ marginInlineEnd: 6, fontSize: '1rem' }} />
                  <Typography variant='caption'>{isArabic ? 'تلقائي' : 'Auto'}</Typography>
                </ToggleButton>
              </ToggleButtonGroup>

              {calculationMode === 'manual' ? (
                <TextField
                  fullWidth
                  type='number'
                  label={isArabic ? 'ساعات العمل' : 'Work Hours'}
                  value={workHours}
                  onChange={e => setWorkHours(e.target.value)}
                  disabled={loading}
                  placeholder={isArabic ? 'أدخل عدد الساعات' : 'Enter Number of Hours'}
                  inputProps={{ min: 0, step: 1 }}
                  size='small'
                />
              ) : (
                <Box className='flex flex-col gap-2'>
                  <Box className='flex gap-2'>
                    <TextField
                      fullWidth
                      type='date'
                      label={isArabic ? 'من تاريخ' : 'From Date'}
                      value={fromDate}
                      onChange={e => setFromDate(e.target.value)}
                      disabled={loading}
                      InputLabelProps={{ shrink: true }}
                      size='small'
                    />
                    <TextField
                      fullWidth
                      type='date'
                      label={isArabic ? 'إلى تاريخ' : 'To Date'}
                      value={toDate}
                      onChange={e => setToDate(e.target.value)}
                      disabled={loading}
                      InputLabelProps={{ shrink: true }}
                      inputProps={{ min: fromDate }}
                      size='small'
                    />
                  </Box>

                  <TextField
                    type='number'
                    label={isArabic ? 'ساعات/يوم' : 'Hours/Day'}
                    value={hoursPerDay}
                    onChange={e => {
                      const val = parseFloat(e.target.value)
                      if (e.target.value === '' || (val >= 0.5 && val <= 24)) {
                        setHoursPerDay(e.target.value)
                        setIsEditingHours(false)
                      }
                    }}
                    disabled={loading}
                    inputProps={{ min: 0.5, max: 24, step: 0.5 }}
                    helperText={isArabic ? 'الحد الأقصى 24 ساعة/يوم' : 'Max 24 hrs/day'}
                    size='small'
                    sx={{ width: '140px' }}
                  />

                  {fromDate && toDate && (
                    <Box className='flex flex-col gap-1.5'>
                      {workHours && (
                        <Alert severity='info' icon={<i className='ri-information-line' />} sx={{ py: 0.3 }}>
                          <Typography variant='caption' sx={{ fontSize: '0.7rem' }}>
                            {isArabic ? 'محسوب: ' : 'Calculated: '}
                            <strong>{workHours}</strong>
                            {isArabic ? ` ساعة (${hoursPerDay} س/يوم)` : ` hrs (${hoursPerDay} h/day)`}
                          </Typography>
                        </Alert>
                      )}

                      <TextField
                        fullWidth
                        type='number'
                        label={isArabic ? 'تعديل الساعات النهائية' : 'Edit Final Hours'}
                        value={workHours}
                        onChange={e => handleWorkHoursEdit(e.target.value)}
                        disabled={loading}
                        inputProps={{ min: 0, step: 1 }}
                        size='small'
                        helperText={isArabic ? 'يمكن التعديل' : 'Editable'}
                      />
                    </Box>
                  )}
                </Box>
              )}

              {error && (
                <Alert severity='error' sx={{ py: 0.5 }}>
                  <Typography variant='caption'>{error}</Typography>
                </Alert>
              )}

              <Button
                fullWidth
                variant='contained'
                onClick={handleCalculate}
                disabled={loading || !accidents || !workHours}
                startIcon={loading ? <CircularProgress size={18} /> : <i className='ri-calculator-line' />}
                sx={{ mt: 1 }}
              >
                {loading ? (isArabic ? 'جاري الحساب...' : 'Calculating...') : isArabic ? 'احسب' : 'Calculate'}
              </Button>
            </Box>
          </Fade>
        ) : (
          <Fade in={!!result} timeout={300}>
            <Box className='flex flex-col gap-3'>
              {/* Frequency Rate Display */}
              <Box
                sx={{
                  p: 2.5,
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
                  <span className='text-2xl'>{severityConfig!.emoji}</span>
                </Typography>
              </Box>

              {/* Interpretation */}
              <Alert
                severity={severityConfig!.color}
                icon={<i className={severityConfig!.icon} />}
                sx={{
                  py: 1,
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
                    <Alert key={index} severity='warning' className='mb-2' sx={{ py: 0.5 }}>
                      <Typography variant='caption'>{warning}</Typography>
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
