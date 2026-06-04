'use client'

import { useState } from 'react'

import { useParams } from 'next/navigation'

import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Card
} from '@mui/material'
import { useTheme, alpha } from '@mui/material/styles'
import { Activity } from 'lucide-react'

import { createGasReadingAction } from '@/server/actions/confinedSpaceActions'
import type { ConfinedSpaceGasReading } from '@/services/operations-safety-services/confinedSpace'
import { useConfinedSpaceTranslations } from '@/hooks/useConfinedSpaceTranslations'

interface GasReadingsTableProps {
  readings: ConfinedSpaceGasReading[]
  permitId: string
  onSuccess?: () => void
}

const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px',
    '& fieldset': { borderColor: 'divider', borderWidth: '1.5px' },
    '&:hover fieldset': { borderColor: 'primary.light' },
    '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' }
  },
  '& .MuiInputLabel-root': { fontSize: '0.875rem' },
  '& .MuiOutlinedInput-input': { fontSize: '0.875rem' }
}

const GasReadingsTable = ({ readings, permitId, onSuccess }: GasReadingsTableProps) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const theme = useTheme()
  const t = useConfinedSpaceTranslations()
  const g = t?.gasReadings

  const [addOpen, setAddOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    oxygenLevel: '',
    flammableGas: '',
    carbonMonoxide: '',
    hydrogenSulfide: '',
    notes: ''
  })

  const handleAdd = async () => {
    if (!form.oxygenLevel) {
      setError(g?.errors?.oxygenRequired ?? 'Oxygen level is required')
      
return
    }

    if (!form.flammableGas) {
      setError(g?.errors?.flammableRequired ?? 'Flammable gas is required')
      
return
    }

    setSubmitting(true)
    setError('')

    try {
      const result = await createGasReadingAction({
        permitId,
        oxygenLevel: Number(form.oxygenLevel),
        flammableGas: Number(form.flammableGas),
        carbonMonoxide: Number(form.carbonMonoxide || 0),
        hydrogenSulfide: Number(form.hydrogenSulfide || 0),
        notes: form.notes
      })

      if (!result.success) {
        setError(result.error || (g?.form?.failed ?? 'Failed to add reading'))
        
return
      }

      setAddOpen(false)
      setForm({ oxygenLevel: '', flammableGas: '', carbonMonoxide: '', hydrogenSulfide: '', notes: '' })
      onSuccess?.()
    } catch {
      setError(g?.form?.failed ?? 'Failed to add reading')
    } finally {
      setSubmitting(false)
    }
  }

  const cols = g?.table?.columns

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Activity size={20} style={{ color: theme.palette.warning.main }} />
          <Typography variant='h6' fontWeight={700}>
            {g?.title ?? 'Gas Readings'}
          </Typography>
        </Box>
        <Button
          variant='contained'
          color='warning'
          size='small'
          startIcon={<i className='ri-add-line' />}
          onClick={() => { setAddOpen(true); setError(''); setForm({ oxygenLevel: '', flammableGas: '', carbonMonoxide: '', hydrogenSulfide: '', notes: '' }) }}
          sx={{ borderRadius: '8px', fontWeight: 600, textTransform: 'none' }}
        >
          {g?.addReading ?? 'Add Reading'}
        </Button>
      </Box>

      <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px', overflow: 'hidden' }}>
        <TableContainer component={Paper} elevation={0} sx={{ overflowX: 'auto' }}>
          <Table sx={{ minWidth: 700 }}>
            <TableHead>
              <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2 }}>
                  {cols?.readingTime ?? 'Reading Time'}
                </TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2 }}>
                  O₂%
                </TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2 }}>
                  {cols?.flammableGas ?? 'Flammable'} (%LEL)
                </TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2 }}>
                  CO (ppm)
                </TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2 }}>
                  H₂S (ppm)
                </TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2 }}>
                  {cols?.recordedBy ?? 'Recorded By'}
                </TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: 0.7, color: 'text.secondary', py: 1.5, px: 2 }}>
                  {cols?.notes ?? 'Notes'}
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {readings.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align='center' sx={{ py: 6 }}>
                    <Typography variant='body2' color='text.secondary'>
                      {g?.table?.empty ?? 'No gas readings recorded'}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                readings.map(r => (
                  <TableRow key={r.id} hover>
                    <TableCell sx={{ py: 1.5, px: 2 }}>
                      <Typography variant='caption' color='text.secondary'>
                        {new Date(r.readingTime).toLocaleString(isAr ? 'ar-EG' : 'en-US')}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ py: 1.5, px: 2 }}>
                      <Typography variant='body2' fontWeight={600}>
                        {r.oxygenLevel}%
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ py: 1.5, px: 2 }}>
                      <Typography variant='body2' fontWeight={600}>
                        {r.flammableGas}%
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ py: 1.5, px: 2 }}>
                      <Typography variant='body2' fontWeight={600}>
                        {r.carbonMonoxide}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ py: 1.5, px: 2 }}>
                      <Typography variant='body2' fontWeight={600}>
                        {r.hydrogenSulfide}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ py: 1.5, px: 2 }}>
                      <Typography variant='caption' color='text.secondary'>
                        {r.recordedByName ?? '—'}
                      </Typography>
                    </TableCell>
                    <TableCell sx={{ py: 1.5, px: 2 }}>
                      <Typography variant='caption' color='text.secondary'>
                        {r.notes || '—'}
                      </Typography>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      <Dialog open={addOpen} onClose={() => !submitting && setAddOpen(false)} fullWidth maxWidth='sm'>
        <DialogTitle sx={{ fontWeight: 700, bgcolor: alpha(theme.palette.warning.main, 0.05) }}>
          {g?.form?.title ?? 'Add Gas Reading'}
        </DialogTitle>
        <DialogContent dividers sx={{ py: 3 }}>
          <Grid container spacing={3}>
            <Grid size={{ xs: 6 }}>
              <TextField
                fullWidth
                label='O₂ %'
                type='number'
                value={form.oxygenLevel}
                onChange={e => setForm(p => ({ ...p, oxygenLevel: e.target.value }))}
                error={!!error && !form.oxygenLevel}
                sx={fieldSx}
              />
            </Grid>
            <Grid size={{ xs: 6 }}>
              <TextField
                fullWidth
                label='%LEL'
                type='number'
                value={form.flammableGas}
                onChange={e => setForm(p => ({ ...p, flammableGas: e.target.value }))}
                error={!!error && !form.flammableGas}
                sx={fieldSx}
              />
            </Grid>
            <Grid size={{ xs: 6 }}>
              <TextField
                fullWidth
                label='CO (ppm)'
                type='number'
                value={form.carbonMonoxide}
                onChange={e => setForm(p => ({ ...p, carbonMonoxide: e.target.value }))}
                sx={fieldSx}
              />
            </Grid>
            <Grid size={{ xs: 6 }}>
              <TextField
                fullWidth
                label='H₂S (ppm)'
                type='number'
                value={form.hydrogenSulfide}
                onChange={e => setForm(p => ({ ...p, hydrogenSulfide: e.target.value }))}
                sx={fieldSx}
              />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label={g?.fields?.notes ?? 'Notes'}
                value={form.notes}
                onChange={e => setForm(p => ({ ...p, notes: e.target.value }))}
                sx={fieldSx}
              />
            </Grid>
          </Grid>
          {error && (
            <Typography variant='caption' color='error.main' sx={{ display: 'block', mt: 1, textAlign: 'center' }}>
              {error}
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 3, gap: 1 }}>
          <Button onClick={() => setAddOpen(false)} disabled={submitting} color='inherit'>
            {g?.form?.cancel ?? 'Cancel'}
          </Button>
          <Button
            onClick={handleAdd}
            variant='contained'
            color='warning'
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={16} color='inherit' /> : undefined}
          >
            {submitting ? (g?.form?.saving ?? 'Saving...') : (g?.form?.save ?? 'Save')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default GasReadingsTable
