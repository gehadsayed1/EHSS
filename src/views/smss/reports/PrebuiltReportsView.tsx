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
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Alert from '@mui/material/Alert'
import Snackbar from '@mui/material/Snackbar'
import TextField from '@mui/material/TextField'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'

import { triggerBlobDownloadAndOpen } from '@/services/reportService'
import { generateReport } from '@/services/reportExecutionEngine'
import type { PrebuiltReportKey } from '@/types/reports'
import { useReportsTranslations } from '@/hooks/useReportsTranslations'
import { REPORT_TAXONOMY, getPrebuiltReports } from '@/configs/reportTaxonomy'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

interface PrebuiltCard {
  key: PrebuiltReportKey
  titleKey: string
  descriptionKey: string
  icon: string
  color: string
  hasDateRange: boolean
}

const PREBUILT_CARD_DEFS: PrebuiltCard[] = [
  {
    key: 'employeeFull',
    titleKey: 'employeeFull',
    descriptionKey: 'employeeFull',
    icon: 'ri-user-3-line',
    color: '#008FFB',
    hasDateRange: false
  },
  {
    key: 'employeeTraining',
    titleKey: 'employeeTraining',
    descriptionKey: 'employeeTraining',
    icon: 'ri-book-open-line',
    color: '#008FFB',
    hasDateRange: true
  },
  {
    key: 'scbaUsers',
    titleKey: 'scbaUsers',
    descriptionKey: 'scbaUsers',
    icon: 'ri-mask-line',
    color: '#4A90D9',
    hasDateRange: true
  },
  {
    key: 'equipmentDrivers',
    titleKey: 'equipmentDrivers',
    descriptionKey: 'equipmentDrivers',
    icon: 'ri-truck-line',
    color: '#00E396',
    hasDateRange: false
  },
  {
    key: 'incidentCost',
    titleKey: 'incidentCost',
    descriptionKey: 'incidentCost',
    icon: 'ri-money-dollar-circle-line',
    color: '#FF6B35',
    hasDateRange: true
  },
  {
    key: 'openCorrectiveActions',
    titleKey: 'openCorrectiveActions',
    descriptionKey: 'openCorrectiveActions',
    icon: 'ri-refresh-line',
    color: '#FEB019',
    hasDateRange: true
  },
  {
    key: 'correctiveActionsAll',
    titleKey: 'correctiveActionsAll',
    descriptionKey: 'correctiveActionsAll',
    icon: 'ri-checklist-line',
    color: '#FEB019',
    hasDateRange: true
  },
  {
    key: 'incidentAnalysis',
    titleKey: 'incidentAnalysis',
    descriptionKey: 'incidentAnalysis',
    icon: 'ri-error-warning-line',
    color: '#FF4560',
    hasDateRange: true
  },
  {
    key: 'chemicalExposure',
    titleKey: 'chemicalExposure',
    descriptionKey: 'chemicalExposure',
    icon: 'ri-flask-line',
    color: '#775DD0',
    hasDateRange: true
  },
  {
    key: 'injuries',
    titleKey: 'injuries',
    descriptionKey: 'injuries',
    icon: 'ri-hospital-line',
    color: '#FF4560',
    hasDateRange: true
  },
  {
    key: 'infectiousDiseases',
    titleKey: 'infectiousDiseases',
    descriptionKey: 'infectiousDiseases',
    icon: 'ri-virus-line',
    color: '#E91E63',
    hasDateRange: true
  },
  {
    key: 'inspection',
    titleKey: 'inspection',
    descriptionKey: 'inspection',
    icon: 'ri-search-eye-line',
    color: '#00B4D8',
    hasDateRange: true
  },
  {
    key: 'investigation',
    titleKey: 'investigation',
    descriptionKey: 'investigation',
    icon: 'ri-find-replace-line',
    color: '#FF6B35',
    hasDateRange: true
  },
  {
    key: 'wasteManagement',
    titleKey: 'wasteManagement',
    descriptionKey: 'wasteManagement',
    icon: 'ri-delete-bin-line',
    color: '#607D8B',
    hasDateRange: true
  },
  {
    key: 'completedTraining',
    titleKey: 'completedTraining',
    descriptionKey: 'completedTraining',
    icon: 'ri-graduation-cap-line',
    color: '#775DD0',
    hasDateRange: true
  },
  {
    key: 'riskRegister',
    titleKey: 'riskRegister',
    descriptionKey: 'riskRegister',
    icon: 'ri-alert-triangle-line',
    color: '#775DD0',
    hasDateRange: true
  },
  {
    key: 'ppeInventory',
    titleKey: 'ppeInventory',
    descriptionKey: 'ppeInventory',
    icon: 'ri-shield-user-line',
    color: '#00E396',
    hasDateRange: true
  },
  {
    key: 'confinedSpacePermits',
    titleKey: 'confinedSpacePermits',
    descriptionKey: 'confinedSpacePermits',
    icon: 'ri-door-closed-line',
    color: '#00B4D8',
    hasDateRange: true
  },
  {
    key: 'contractorEvaluation',
    titleKey: 'contractorEvaluation',
    descriptionKey: 'contractorEvaluation',
    icon: 'ri-star-line',
    color: '#00E396',
    hasDateRange: true
  },
  {
    key: 'contractorPermits',
    titleKey: 'contractorPermits',
    descriptionKey: 'contractorPermits',
    icon: 'ri-file-list-3-line',
    color: '#00C897',
    hasDateRange: true
  },
  {
    key: 'hotWorkPermits',
    titleKey: 'hotWorkPermits',
    descriptionKey: 'hotWorkPermits',
    icon: 'ri-fire-line',
    color: '#FF4560',
    hasDateRange: true
  },
  {
    key: 'equipmentSafety',
    titleKey: 'equipmentSafety',
    descriptionKey: 'equipmentSafety',
    icon: 'ri-tools-fill',
    color: '#FF6B35',
    hasDateRange: true
  },
  {
    key: 'jsaAnalysis',
    titleKey: 'jsaAnalysis',
    descriptionKey: 'jsaAnalysis',
    icon: 'ri-search-eye-line',
    color: '#775DD0',
    hasDateRange: true
  },
  {
    key: 'jsaTaskAnalysis',
    titleKey: 'jsaTaskAnalysis',
    descriptionKey: 'jsaTaskAnalysis',
    icon: 'ri-clipboard-line',
    color: '#9B59B6',
    hasDateRange: true
  },
  {
    key: 'loto',
    titleKey: 'loto',
    descriptionKey: 'loto',
    icon: 'ri-lock-2-line',
    color: '#FEB019',
    hasDateRange: true
  },
  {
    key: 'processSafety',
    titleKey: 'processSafety',
    descriptionKey: 'processSafety',
    icon: 'ri-settings-3-line',
    color: '#00B4D8',
    hasDateRange: true
  },
  {
    key: 'safetyBudget',
    titleKey: 'safetyBudget',
    descriptionKey: 'safetyBudget',
    icon: 'ri-money-dollar-circle-line',
    color: '#00B4D8',
    hasDateRange: true
  }
]

// Build a lookup: prebuiltKey → category (for badge display)
const PREBUILT_TAXONOMY_MAP = Object.fromEntries(
  getPrebuiltReports().map(r => {
    const cat = REPORT_TAXONOMY.find(c => c.reports.some(rr => rr.code === r.code))

    
return [r.prebuiltKey!, cat]
  })
)

// Build a lookup: prebuiltKey → reportCode (for execution engine routing)
const PREBUILT_KEY_TO_CODE: Record<PrebuiltReportKey, string> = Object.fromEntries(
  getPrebuiltReports()
    .filter(r => r.prebuiltKey)
    .map(r => [r.prebuiltKey!, r.code])
) as Record<PrebuiltReportKey, string>

interface DateRangeDialogProps {
  open: boolean
  cardTitle: string
  onClose: () => void
  onDownload: (startDate: string, endDate: string) => void
  downloading: boolean
  startDateLabel: string
  endDateLabel: string
  cancelLabel: string
  downloadLabel: string
  downloadingLabel: string
}

const DateRangeDialog = ({
  open,
  cardTitle,
  onClose,
  onDownload,
  downloading,
  startDateLabel,
  endDateLabel,
  cancelLabel,
  downloadLabel,
  downloadingLabel
}: DateRangeDialogProps) => {
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  return (
    <Dialog open={open} onClose={onClose} maxWidth='xs' fullWidth PaperProps={{ sx: { borderRadius: '14px' } }}>
      <DialogTitle sx={{ fontWeight: 700 }}>{cardTitle}</DialogTitle>
      <DialogContent dividers>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
          <TextField
            fullWidth
            label={startDateLabel}
            type='date'
            value={startDate}
            onChange={e => setStartDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
            size='small'
          />
          <TextField
            fullWidth
            label={endDateLabel}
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
          {cancelLabel}
        </Button>
        <PermissionGate permission={PERMISSIONS.REPORTS.EXPORT}>
          <Button
            variant='contained'
            onClick={() => onDownload(startDate, endDate)}
            disabled={downloading}
            startIcon={
              downloading ? <CircularProgress size={16} color='inherit' /> : <i className='ri-download-cloud-line' />
            }
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px' }}
          >
            {downloading ? downloadingLabel : downloadLabel}
          </Button>
        </PermissionGate>
      </DialogActions>
    </Dialog>
  )
}

const PrebuiltReportsView = () => {
  const t = useReportsTranslations()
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
      const reportCode = PREBUILT_KEY_TO_CODE[key]
      const params: Record<string, unknown> = {}

      if (startDate) params['StartDate'] = startDate
      if (endDate) params['EndDate'] = endDate

      const { blob, extension } = await generateReport({
        reportCode,
        parameters: params,
        format: 2
      })

      triggerBlobDownloadAndOpen(blob, `${key}-report.${extension}`)
      showSnackbar(t?.prebuilt?.snackbar?.success ?? 'Report downloaded successfully', 'success')
    } catch {
      showSnackbar(t?.prebuilt?.snackbar?.failed ?? 'Failed to download report. Please try again.', 'error')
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

  const getCardTitle = (key: string): string => {
    return t?.prebuilt?.reports?.[key]?.title ?? key
  }

  const getCardDescription = (key: string): string => {
    return t?.prebuilt?.reports?.[key]?.description ?? ''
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
            {t?.prebuilt?.title ?? 'Prebuilt Reports'}
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            {t?.prebuilt?.subtitle ?? 'One-click export of standard safety reports'}
          </Typography>
        </Box>
      </Box>

      {/* Cards Grid */}
      <Grid container spacing={3}>
        {PREBUILT_CARD_DEFS.map(card => {
          const cardTitle = getCardTitle(card.titleKey)
          const cardDescription = getCardDescription(card.descriptionKey)

          return (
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
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant='body1' fontWeight={700}>
                        {cardTitle}
                      </Typography>
                      <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mb: 0.5 }}>
                        {cardDescription}
                      </Typography>
                      {/* Taxonomy category badge */}
                      {(() => {
                        const taxCat = PREBUILT_TAXONOMY_MAP[card.key]

                        
return taxCat ? (
                          <Chip
                            icon={<i className={taxCat.icon} style={{ fontSize: 12, color: taxCat.color }} />}
                            label={taxCat.name}
                            size='small'
                            sx={{
                              bgcolor: `${taxCat.color}12`,
                              color: taxCat.color,
                              fontWeight: 600,
                              fontSize: '0.65rem',
                              height: 20
                            }}
                          />
                        ) : null
                      })()}
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Typography
                      variant='caption'
                      color='text.disabled'
                      sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                    >
                      <i className='ri-file-text-line' style={{ fontSize: 12 }} />
                      {t?.prebuilt?.csvExport ?? 'CSV Export'}
                      {card.hasDateRange && ` · ${t?.prebuilt?.dateRange ?? 'Date range'}`}
                    </Typography>
                    <PermissionGate permission={PERMISSIONS.REPORTS.EXPORT}>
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
                        {downloadingKey === card.key
                          ? (t?.common?.downloading ?? 'Downloading…')
                          : (t?.prebuilt?.downloadButton ?? 'Download')}
                      </Button>
                    </PermissionGate>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          )
        })}
      </Grid>

      {/* Date range dialog */}
      <DateRangeDialog
        open={!!dialogCard}
        cardTitle={dialogCard ? getCardTitle(dialogCard.titleKey) : ''}
        onClose={() => setDialogCard(null)}
        onDownload={(startDate, endDate) => dialogCard && handleDownload(dialogCard.key, startDate, endDate)}
        downloading={!!downloadingKey}
        startDateLabel={t?.prebuilt?.startDate ?? 'Start Date'}
        endDateLabel={t?.prebuilt?.endDate ?? 'End Date'}
        cancelLabel={t?.common?.cancel ?? 'Cancel'}
        downloadLabel={t?.prebuilt?.downloadButton ?? 'Download'}
        downloadingLabel={t?.common?.downloading ?? 'Downloading…'}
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
