'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import { alpha } from '@mui/material/styles'
import { useDictionary } from '@/contexts/DictionaryContext'
import SPIForm from '@/components/spi/SPIForm'
import SPIStatusBadge from '@/components/spi/SPIStatusBadge'
import SPIThresholdLegend from '@/components/spi/SPIThresholdLegend'
import SPIHistoryTable from '@/components/spi/SPIHistoryTable'
import { calculateAccidentRate, formatSPIValue } from '@/utils/spi'
import { determineLevel, getColorForLevel, LEVEL_EMOJIS, LEVEL_ICONS } from '@/utils/spi'
import type { SPIRecord, SPIFormInputs, KPILevel } from '@/types/spi'
import { THRESHOLDS } from '@/types/spi'

const getStoredHistory = (): SPIRecord[] => {
  if (typeof window === 'undefined') return []
  try { const stored = localStorage.getItem('spiHistory'); return stored ? JSON.parse(stored) : [] } catch { return [] }
}
const saveToStorage = (records: SPIRecord[]) => { localStorage.setItem('spiHistory', JSON.stringify(records)) }

const AccidentRatePage = () => {
  const dictionary = useDictionary()
  const [result, setResult] = useState<{ value: number; level: KPILevel } | null>(null)
  const [history, setHistory] = useState<SPIRecord[]>([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [displayValue, setDisplayValue] = useState(0)
  const prevResultRef = useRef<number | null>(null)

  useEffect(() => { setHistory(getStoredHistory().filter(r => r.type === 'accident-rate')) }, [])
  useEffect(() => {
    if (!result) { setDisplayValue(0); return }
    if (prevResultRef.current === result.value) return
    prevResultRef.current = result.value
    let start = 0; const end = result.value; const duration = 800; const inc = end / (duration / 16)
    const t = setInterval(() => { start += inc; if (start >= end) { setDisplayValue(end); clearInterval(t) } else setDisplayValue(start) }, 16)
    return () => clearInterval(t)
  }, [result])

  const handleCalculate = useCallback(async (data: SPIFormInputs) => {
    setLoading(true); await new Promise(r => setTimeout(r, 200))
    const value = calculateAccidentRate(data.numberOfAccidents ?? 0, data.numberOfEmployees ?? 0)
    const level = determineLevel(value, 'accident-rate'); setResult({ value, level }); setLoading(false)
  }, [])

  const handleSave = useCallback(() => {
    if (!result) return; setSaving(true)
    const record: SPIRecord = { id: Date.now(), name: 'Accident Rate', date: new Date().toISOString(), value: result.value, level: result.level, type: 'accident-rate' }
    const updated = [...getStoredHistory(), record]; saveToStorage(updated); setHistory(prev => [record, ...prev]); setSaving(false)
  }, [result])

  const handleDelete = useCallback((id: number) => { const updated = getStoredHistory().filter(r => r.id !== id); saveToStorage(updated); setHistory(updated.filter(r => r.type === 'accident-rate')) }, [])
  const handleReset = useCallback(() => { setResult(null); prevResultRef.current = null; setDisplayValue(0) }, [])

  const t = (dictionary as any)?.spi || {}

  return (
    <Box>
      <Box className='flex items-center justify-between gap-4 mb-3'>
        <Box>
          <Typography variant='h5' className='font-bold'>{t.accidentRate || 'Accident Rate'}</Typography>
          <Typography variant='body2' className='text-textSecondary'>{t.accidentRateFormula || '(Accidents / Employees) × 1000'}</Typography>
        </Box>
      </Box>

      <Card sx={{ bgcolor: 'action.hover', mb: 3 }}>
        <CardContent sx={{ py: 1.5, '&:last-child': { pb: 1.5 } }}>
          <SPIThresholdLegend thresholds={THRESHOLDS['accident-rate']} dictionary={dictionary} value={result ? displayValue : undefined} />
        </CardContent>
      </Card>

      <Grid container spacing={3} className='mb-3'>
        <Grid size={{ xs: 12, md: 5 }}>
          <Card>
            <CardContent>
              <SPIForm
                type='accident-rate'
                dictionary={dictionary}
                formulaDescription={t.accidentRateFormula || '(Number of Accidents / Number of Employees) × 1000'}
                fields={[
                  { name: 'numberOfAccidents', label: t.numberOfAccidents || 'Number of Accidents' },
                  { name: 'numberOfEmployees', label: t.numberOfEmployees || 'Number of Employees' }
                ]}
                dateRangeField='numberOfEmployees'
                dateRangeLabel={t.numberOfEmployees || 'Number of Employees'}
                onSubmit={handleCalculate}
                loading={loading}
              />
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 7 }}>
          {result ? (
            <Card
              sx={{
                height: '100%',
                border: theme => `2px solid ${getColorForLevel(result.level)}`,
                bgcolor: theme => alpha(getColorForLevel(result.level), 0.06)
              }}
            >
              <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', py: 3 }}>
                <Box className='flex flex-col items-center text-center'>
                  <Typography variant='caption' className='text-textSecondary tracking-wide uppercase mb-2'>
                    <i className='ri-bar-chart-line' style={{ marginInlineEnd: 4 }} />{t.result || 'Result'}
                  </Typography>
                  <Box className='flex items-center justify-center gap-3 mb-2'>
                    <Typography
                      variant='h2'
                      className='font-bold'
                      sx={{ color: getColorForLevel(result.level), fontSize: { xs: '2.5rem', md: '3rem' } }}
                    >
                      {formatSPIValue(displayValue, 'accident-rate')}
                    </Typography>
                    <Typography variant='h3' sx={{ fontSize: { xs: '2rem', md: '2.5rem' } }}>{LEVEL_EMOJIS[result.level]}</Typography>
                  </Box>
                  <Box className='mb-2'><SPIStatusBadge level={result.level} dictionary={dictionary} size='medium' /></Box>
                  <Box className='flex items-center justify-center gap-2 px-4 py-1.5 rounded-full' sx={{ bgcolor: theme => alpha(getColorForLevel(result.level), 0.1) }}>
                    <i className={LEVEL_ICONS[result.level]} style={{ color: getColorForLevel(result.level) }} />
                    <Typography variant='caption' className='font-medium' sx={{ color: getColorForLevel(result.level) }}>
                      {t.accidentRateFormula || '(Accidents / Employees) × 1000'}
                    </Typography>
                  </Box>
                  <Box className='flex justify-center gap-3 mt-4'>
                    <Button variant='contained' color='primary' onClick={handleSave} disabled={saving} startIcon={saving ? <CircularProgress size={16} color='inherit' /> : <i className='ri-save-line' />} sx={{ minWidth: 130 }}>
                      {saving ? (t.loading || '...') : (t.save || 'Save')}
                    </Button>
                    <Button variant='outlined' onClick={handleReset} startIcon={<i className='ri-refresh-line' />} sx={{ minWidth: 130 }}>
                      {t.clearHistory || 'New'}
                    </Button>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          ) : (
            <Card sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'action.hover' }}>
              <Box className='flex flex-col items-center text-center py-8'>
                <Box className='flex items-center justify-center w-14 h-14 rounded-full mb-3' sx={{ bgcolor: theme => alpha(theme.palette.primary.main, 0.1) }}>
                  <i className='ri-bar-chart-2-line text-2xl text-primary' />
                </Box>
                <Typography variant='body1' className='text-textSecondary'>{t.noResult || 'No Result Yet'}</Typography>
                <Typography variant='body2' className='text-textSecondary'>{t.enterValues || 'Enter values and click Calculate'}</Typography>
              </Box>
            </Card>
          )}
        </Grid>
      </Grid>

      <Card>
        <CardContent sx={{ py: 1.5, '&:last-child': { pb: 1.5 } }}>
          <Typography variant='subtitle2' className='text-textSecondary flex items-center gap-2 mb-2'>
            <i className='ri-history-line' />{t.history || 'History'}
          </Typography>
          <SPIHistoryTable records={history} dictionary={dictionary} onDelete={handleDelete} />
        </CardContent>
      </Card>
    </Box>
  )
}

export default AccidentRatePage
