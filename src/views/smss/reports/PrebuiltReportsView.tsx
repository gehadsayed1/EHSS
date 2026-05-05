'use client'

/**
 * Prebuilt Reports — static card grid with direct download triggers.
 *
 * Each card maps to a specific prebuilt endpoint.
 * Downloads use blob handling — no page navigation.
 */

import { useState } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import Alert from '@mui/material/Alert'
import Snackbar from '@mui/material/Snackbar'
import TextField from '@mui/material/TextField'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import { downloadPrebuiltReport, triggerBlobDownload } from '@/services/reportService'
import type { PrebuiltReportKey } from '@/types/reports'

interface PrebuiltCard {
  key: PrebuiltReportKey
  title: string
  description: string
  icon: string
  color: string
  hasDateRange: boolean
}

const PREBUILT_CARDS: PrebuiltCard[] = [
  {
    key: 'employeeFull',
    title: 'Employee Full Report',
    description: 'Complete employee data export including all safety records',
    icon: 'ri-user-3-line',
    color: '#008FFB',
    hasDateRange: false
  },
  {
    key: 'equipmentDrivers',
    title: 'Equipment & Drivers',
    description: 'Equipment assignments and driver records export',
    icon: 'ri-truck-line',
    color: '#00E396',
    hasDateRange: false
  },
  {
    key: 'openCorrectiveActions',
    title: 'Open Corrective Actions',
    description: 'All open corrective actions requiring attention',
    icon: 'ri-refresh-line',
    color: '#FEB019',
    hasDateRange: true
  },
  {
    key: 'incidentAnalysis',
    title: 'Incident Analysis',
    description: 'Incident data analysis for the selected period',
    icon: 'ri-error-warning-line',
    color: '#FF4560',
    hasDateRange: true
  },
  {
    key: 'completedTraining',
    title: 'Completed Training',
    description: 'Training completion records and certificates',
    icon: 'ri-graduation-cap-line',
    color: '#775DD0',
    hasDateRange: true
  },
  {
    key: 'safetyBudget',
    title: 'Safety Budget',
    description: 'Safety budget allocation and expenditure report',
    icon: 'ri-money-dollar-circle-line',
    color: '#00B4D8',
    hasDateRange: true
  }
]

interface DateRangeDialogProps {
  open: boolean
  card: PrebuiltCard | null
  onClose: () => void
  onDownload: (key: PrebuiltReportKey, startDate: string, endDate: string) => void
  downloading: boolean
}

const DateRangeDialog = ({ open, card, onClose, onDownload, downloading }: DateRangeDialogProps) => {
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  return (
    <Dialog open={open} onClose={onClose} maxWidth='xs' fullWidth PaperProps={{ sx: { borderRadius: '14px' } }}>
      <DialogTitle sx={{ fontWeight: 700 }}>{card?.title}</DialogTitle>
      <DialogContent dividers>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
          <TextField
            fullWidth
            label='Start Date'
            type='date'
            value={startDate}
            onChange={e => setStartDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
            size='small'
          />
          <TextField
            fullWidth
            label='End Date'
            type='date'
            value={endDate}
            onChange={e => setEndDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
            size='small'
          />
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} sx={{ textTransform: 'none', borderRadius: '6px' }}>
          Cancel
        </Button>
        <Button
          variant='contained'
          onClick={() => card && onDownload(card.key, startDate, endDate)}
          disabled={downloading}
          startIcon={
            downloading ? <CircularProgress size={16} color='inherit' /> : <i className='ri-download-cloud-line' />
          }
          sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px' }}
        >
          {downloading ? 'Downloading…' : 'Download'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

const PrebuiltReportsView = () => {
  const [downloadingKey, setDownloadingKey] = useState<PrebuiltReportKey | null>(null)
  const [dialogCard, setDialogCard] = useState<PrebuiltCard | null>(null)
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const showSnackbar = (message: string, severity: 'success' | 'error') =>
    setSnackbar({ open: true, message, severity })

  const handleDownload = async (key: PrebuiltReportKey, startDate?: string, endDate?: string) => {
    setDownloadingKey(key)
    setDialogCard(null)
    try {
      const blob = await downloadPrebuiltReport(key, {
        startDate: startDate || undefined,
        endDate: endDate || undefined
      })
      triggerBlobDownload(blob, `${key}-report.csv`)
      showSnackbar('Report downloaded successfully', 'success')
    } catch {
      showSnackbar('Failed to download report. Please try again.', 'error')
    } finally {
      setDownloadingKey(null)
    }
  }

  const handleCardClick = (card: PrebuiltCard) => {
    if (card.hasDateRange) {
      setDialogCard(card)
    } else {
      handleDownload(card.key)
    }
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: '10px',
            bgcolor: '#00E39615',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <i className='ri-download-cloud-line' style={{ fontSize: 18, color: '#00E396' }} />
        </Box>
        <Box>
          <Typography variant='h5' fontWeight={700}>
            Prebuilt Reports
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            One-click export of standard safety reports
          </Typography>
        </Box>
      </Box>

      {/* Cards Grid */}
      <Grid container spacing={3}>
        {PREBUILT_CARDS.map(card => (
          <Grid key={card.key} size={{ xs: 12, sm: 6, md: 4 }}>
            <Card
              elevation={0}
              sx={{
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: '14px',
                height: '100%',
                position: 'relative',
                overflow: 'hidden',
                transition: 'border-color 0.15s, box-shadow 0.15s',
                '&:hover': {
                  borderColor: card.color,
                  boxShadow: `0 4px 20px ${card.color}20`
                }
              }}
            >
              {/* Ghost icon decoration */}
              <Box sx={{ position: 'absolute', bottom: -16, right: -16, opacity: 0.05, pointerEvents: 'none' }}>
                <i className={card.icon} style={{ fontSize: 100, color: card.color }} />
              </Box>

              <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, mb: 2 }}>
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: '12px',
                      bgcolor: `${card.color}15`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    <i className={card.icon} style={{ fontSize: 24, color: card.color }} />
                  </Box>
                  <Box>
                    <Typography variant='body1' fontWeight={700}>
                      {card.title}
                    </Typography>
                    <Typography variant='caption' color='text.secondary'>
                      {card.description}
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Typography
                    variant='caption'
                    color='text.disabled'
                    sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                  >
                    <i className='ri-file-text-line' style={{ fontSize: 12 }} />
                    CSV Export
                    {card.hasDateRange && ' · Date range'}
                  </Typography>
                  <Button
                    variant='contained'
                    size='small'
                    onClick={() => handleCardClick(card)}
                    disabled={downloadingKey === card.key}
                    startIcon={
                      downloadingKey === card.key ? (
                        <CircularProgress size={14} color='inherit' />
                      ) : (
                        <i className='ri-download-line' />
                      )
                    }
                    sx={{
                      textTransform: 'none',
                      fontWeight: 600,
                      borderRadius: '6px',
                      bgcolor: card.color,
                      '&:hover': { bgcolor: card.color, filter: 'brightness(0.9)' }
                    }}
                  >
                    {downloadingKey === card.key ? 'Downloading…' : 'Download'}
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Date range dialog */}
      <DateRangeDialog
        open={!!dialogCard}
        card={dialogCard}
        onClose={() => setDialogCard(null)}
        onDownload={handleDownload}
        downloading={!!downloadingKey}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar(s => ({ ...s, open: false }))}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default PrebuiltReportsView
