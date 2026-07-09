'use client'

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
import SPIHistoryTable from '@/components/spi/SPIHistoryTable'
import SPIEmptyState from '@/components/spi/SPIEmptyState'
import SPIErrorAlert from '@/components/spi/SPIErrorAlert'
import { useSPICalculator, useSPIHistoryManager } from '@/hooks/spi'
import { formatSPIValue, getColorForLevel, LEVEL_EMOJIS, LEVEL_ICONS } from '@/utils/spi'
import type { SPIFormInputs } from '@/types/spi'

const AccidentRatePage = () => {
  const dictionary = useDictionary()
  const { result, displayValue, calculating, error: calcError, calculate, reset } = useSPICalculator('accident-rate')
  const { history, loading, saving, error: historyError, saveRecord, deleteRecord } = useSPIHistoryManager('accident-rate')

  const t = (dictionary as any)?.spi || {}

  return (
    <Box>
      <Box className='flex items-center justify-between gap-4 mb-3'>
        <Box>
          <Typography variant='h5' className='font-bold'>{t.accidentRate || 'Accident Rate'}</Typography>
          <Typography variant='body2' className='text-textSecondary'>{t.accidentRateFormula || '(Accidents / Employees) × 1000'}</Typography>
        </Box>
      </Box>

      {(calcError || historyError) && <SPIErrorAlert message={calcError || historyError || ''} />}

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
                onSubmit={(data: SPIFormInputs) => calculate({
                  numberOfAccidents: data.numberOfAccidents ?? 0,
                  numberOfEmployees: data.numberOfEmployees ?? 0
                })}
                loading={calculating}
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
                    <Button variant='contained' color='primary' onClick={() => saveRecord(result.value, result.level)} disabled={saving} startIcon={saving ? <CircularProgress size={16} color='inherit' /> : <i className='ri-save-line' />} sx={{ minWidth: 130 }}>
                      {saving ? (t.loading || '...') : (t.save || 'Save')}
                    </Button>
                    <Button variant='outlined' onClick={reset} startIcon={<i className='ri-refresh-line' />} sx={{ minWidth: 130 }}>
                      {t.clearHistory || 'New'}
                    </Button>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          ) : (
            <SPIEmptyState
              icon='ri-bar-chart-2-line'
              title={t.noResult || 'No Result Yet'}
              description={t.enterValues || 'Enter values and click Calculate'}
            />
          )}
        </Grid>
      </Grid>

      <Card>
        <CardContent sx={{ py: 1.5, '&:last-child': { pb: 1.5 } }}>
          <Typography variant='subtitle2' className='text-textSecondary flex items-center gap-2 mb-2'>
            <i className='ri-history-line' />{t.history || 'History'}
          </Typography>
          {loading ? (
            <Box className='flex items-center justify-center py-4'><CircularProgress size={24} /></Box>
          ) : (
            <SPIHistoryTable records={history} dictionary={dictionary} onDelete={(id) => deleteRecord(id)} />
          )}
        </CardContent>
      </Card>
    </Box>
  )
}

export default AccidentRatePage
