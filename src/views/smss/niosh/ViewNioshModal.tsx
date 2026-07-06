'use client'

import { useState, useEffect, useCallback } from 'react'

import { useParams } from 'next/navigation'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Grid from '@mui/material/Grid'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import Alert from '@mui/material/Alert'
import CircularProgress from '@mui/material/CircularProgress'
import Divider from '@mui/material/Divider'

import ExportButton from '@/components/shared/ExportButton'
import { useDictionary } from '@/contexts/DictionaryContext'
import { getNioshById } from '@/services/nioshService'
import type { NioshAnalysisDTO } from '@/services/nioshService'
import type { User } from '@/services/usersService'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getRiskChipColor(lRiskStatus: number | null | undefined): 'success' | 'warning' | 'error' | 'default' {
  if (lRiskStatus === 1) return 'success'
  if (lRiskStatus === 2) return 'warning'
  if (lRiskStatus === 3) return 'error'
  
return 'default'
}

function getRiskIcon(lRiskStatus: number | null | undefined): string {
  if (lRiskStatus === 1) return 'ri-checkbox-circle-fill'
  if (lRiskStatus === 2) return 'ri-alert-fill'
  if (lRiskStatus === 3) return 'ri-error-warning-fill'
  
return 'ri-question-line'
}

function getLiColor(li: number | null | undefined): string {
  if (li == null) return 'text.disabled'
  if (li < 1) return 'success.main'
  if (li <= 3) return 'warning.main'
  
return 'error.main'
}

function safeFixed(value: number | null | undefined, decimals: number): string {
  if (value == null || isNaN(value)) return '\u2014'
  
return value.toFixed(decimals)
}

function couplingLabel(value: number | null | undefined, t: any): string {
  const labels: Record<number, string> = {
    1: t?.form?.couplingOptions?.good ?? 'Good',
    2: t?.form?.couplingOptions?.fair ?? 'Fair',
    3: t?.form?.couplingOptions?.poor ?? 'Poor'
  }

  
return value != null ? (labels[value] ?? '\u2014') : '\u2014'
}

function unitSystemLabel(value: number | null | undefined, t: any): string {
  if (value === 0) return t?.enums?.unitSystem?.['0'] ?? 'Metric'
  if (value === 1) return t?.enums?.unitSystem?.['1'] ?? 'Imperial'
  
return '\u2014'
}

// ─── DetailItem — matches Confined Space overview pattern ─────────────────────

const DetailItem = ({ icon, label, value }: { icon: string; label: string; value: React.ReactNode }) => (
  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, py: 1 }}>
    <Box
      sx={{
        width: 32, height: 32, borderRadius: '8px', bgcolor: 'action.hover',
        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
      }}
    >
      <i className={icon} style={{ fontSize: 15, opacity: 0.6 }} />
    </Box>
    <Box sx={{ minWidth: 0 }}>
      <Typography
        variant='caption' color='text.secondary' fontWeight={600}
        sx={{ textTransform: 'uppercase', letterSpacing: 0.5, fontSize: '0.68rem' }}
      >
        {label}
      </Typography>
      <Typography variant='body2' color='text.primary' fontWeight={600} sx={{ mt: 0.25 }}>
        {value ?? '\u2014'}
      </Typography>
    </Box>
  </Box>
)

// ─── SectionTitle — matches Confined Space overview pattern ───────────────────

const SectionTitle = ({ icon, label }: { icon: string; label: string }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2, mt: 3 }}>
    <Box
      sx={{
        width: 28, height: 28, borderRadius: '8px', bgcolor: 'warning.lighter',
        display: 'flex', alignItems: 'center', justifyContent: 'center'
      }}
    >
      <i className={icon} style={{ fontSize: 14, color: 'var(--mui-palette-warning-main)' }} />
    </Box>
    <Typography variant='subtitle2' fontWeight={700}>{label}</Typography>
  </Box>
)

// ─── ParamBox — displays a single NIOSH parameter ─────────────────────────────

const ParamBox = ({ label, value, unit }: { label: string; value: string; unit?: string }) => (
  <Box
    sx={{
      textAlign: 'center', p: 1.5, borderRadius: '10px', bgcolor: 'background.paper',
      border: '1px solid', borderColor: 'divider'
    }}
  >
    <Typography variant='h5' fontWeight={800} color='primary.main' sx={{ lineHeight: 1.1 }}>
      {value}
    </Typography>
    <Typography variant='caption' color='text.secondary' fontWeight={600} display='block' sx={{ mt: 0.5 }}>
      {label}{unit ? ` (${unit})` : ''}
    </Typography>
  </Box>
)

// ─── Props ────────────────────────────────────────────────────────────────────

type ViewNioshModalProps = {
  open: boolean
  analysisId: string | null
  onClose: () => void
  users?: User[]
}

// ─── Component ────────────────────────────────────────────────────────────────

const ViewNioshModal = ({ open, analysisId, onClose, users = [] }: ViewNioshModalProps) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const dict = useDictionary()
  const t = (dict as any)?.niosh

  const [analysis, setAnalysis] = useState<NioshAnalysisDTO | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchDetail = useCallback(async (id: string) => {
    setLoading(true)
    setError(null)

    try {
      const data = await getNioshById(id)

      setAnalysis(data)
    } catch {
      setError('Failed to load analysis details')
      setAnalysis(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (open && analysisId) {
      fetchDetail(analysisId)
    } else {
      setAnalysis(null)
      setError(null)
    }
  }, [open, analysisId, fetchDetail])

  const handleClose = () => {
    if (!loading) onClose()
  }

  const severity = analysis?.lRiskStatus === 1 ? 'success'
    : analysis?.lRiskStatus === 2 ? 'warning'
    : analysis?.lRiskStatus === 3 ? 'error'
    : 'error'

  const riskLabel = analysis?.riskStatusName ??
    (analysis?.lRiskStatus === 1 ? (t?.enums?.riskStatus?.['1'] ?? 'Acceptable')
      : analysis?.lRiskStatus === 2 ? (t?.enums?.riskStatus?.['2'] ?? 'Moderate Risk')
        : analysis?.lRiskStatus === 3 ? (t?.enums?.riskStatus?.['3'] ?? 'High Risk')
          : '\u2014')

  const multipliersPresent = analysis?.hm != null || analysis?.vm != null || analysis?.dm != null ||
    analysis?.am != null || analysis?.fm != null || analysis?.cm != null

  const nioshExportColumns = [
    { key: 'taskName', label: 'Task Name', width: 25 },
    { key: 'analystName', label: 'Analyst', width: 20 },
    { key: 'departmentName', label: 'Department', width: 20 },
    { key: 'analysisDate', label: 'Analysis Date', width: 16, format: 'date' as const },
    { key: 'loadWeightKg', label: 'Load (kg)', width: 12 },
    { key: 'h_cm', label: 'H (cm)', width: 10 },
    { key: 'v_cm', label: 'V (cm)', width: 10 },
    { key: 'd_cm', label: 'D (cm)', width: 10 },
    { key: 'a_deg', label: 'A (deg)', width: 10 },
    { key: 'f_perMin', label: 'F (lifts/min)', width: 14 },
    { key: 'rwL_Kg', label: 'RWL (kg)', width: 12 },
    { key: 'li', label: 'LI', width: 8 },
    { key: 'riskStatusName', label: 'Risk Level', width: 16 }
  ]

  const fetchNioshExport = async () => {
    if (!analysis) return []
    return [{ ...analysis }]
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth='md'
      fullWidth
      scroll='body'
      PaperProps={{
        sx: { borderRadius: '16px', maxHeight: '90vh' }
      }}
    >
      {/* ── Header ── */}
      <DialogTitle sx={{ px: 3, py: 2.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
            <Box
              sx={{
                width: 44, height: 44, borderRadius: '12px',
                background: 'linear-gradient(135deg, var(--mui-palette-primary-light), var(--mui-palette-primary-dark))',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                boxShadow: '0 4px 14px rgba(var(--mui-palette-primary-mainChannel) / 0.35)'
              }}
            >
              <i className='ri-bar-chart-line' style={{ fontSize: 22, color: '#fff' }} />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant='h5' fontWeight={700} noWrap>
                {analysis?.taskName ?? (loading ? 'Loading...' : 'NIOSH Analysis')}
              </Typography>
              {analysis?.id && (
                <Typography variant='caption' color='text.secondary' fontWeight={500}>
                  ID: {analysis.id}
                </Typography>
              )}
            </Box>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <ExportButton
              fetcher={fetchNioshExport}
              columns={nioshExportColumns}
              filename={`niosh-analysis-${analysis?.id ?? 'details'}`}
              sheetName='NIOSH Analysis'
              title={`NIOSH Analysis - ${analysis?.taskName ?? ''}`}
              langValue={lang as string}
              iconOnly
              buttonLabel='Excel'
            />
            <IconButton onClick={handleClose} size='small' sx={{ flexShrink: 0, mt: 0.5 }}>
              <i className='ri-close-line' style={{ fontSize: 20 }} />
            </IconButton>
          </Box>
        </Box>
      </DialogTitle>

      <Divider />

      <DialogContent sx={{ px: 3, py: 2.5 }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 10 }}>
            <CircularProgress size={36} />
          </Box>
        ) : error ? (
          <Alert severity='error' sx={{ borderRadius: '10px' }}>{error}</Alert>
        ) : !analysis ? null : (
          <Stack spacing={3}>
            {/* ── CARD 1: Analysis Identity ── */}
            <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px' }}>
              <CardContent>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <Box>
                    <Typography variant='body1' color='text.secondary' sx={{ mb: 1 }}>
                      {t?.detail?.createdLabel ?? 'Created'} {new Date(analysis.createdAt).toLocaleDateString(
                        isAr ? 'ar-EG' : 'en-US',
                        { year: 'numeric', month: 'long', day: 'numeric' }
                      )}
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      {analysis.lRiskStatus != null && (
                        <Chip
                          label={riskLabel}
                          color={getRiskChipColor(analysis.lRiskStatus)}
                          size='small'
                          icon={<i className={getRiskIcon(analysis.lRiskStatus)} style={{ fontSize: 12 }} />}
                          sx={{ fontWeight: 700, fontSize: '0.75rem' }}
                        />
                      )}
                    </Box>
                  </Box>
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <DetailItem
                        icon='ri-user-star-line'
                        label={t?.detail?.analyst ?? t?.table?.columns?.analyst ?? 'Analyst'}
                        value={isAr && analysis.analystNameAr ? analysis.analystNameAr : (analysis.analystName ?? '\u2014')}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <DetailItem
                        icon='ri-building-line'
                        label={t?.table?.columns?.department ?? 'Department'}
                        value={isAr && analysis.departmentNameAr ? analysis.departmentNameAr : (analysis.departmentName ?? '\u2014')}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <DetailItem
                        icon='ri-user-line'
                        label={t?.detail?.employee ?? 'Employee'}
                        value={
                          analysis.employeeId
                            ? (users.find(u => u.id === analysis.employeeId)?.[isAr ? 'fullNameAr' : 'fullName'] ?? '\u2014')
                            : '\u2014'
                        }
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <DetailItem
                        icon='ri-calendar-line'
                        label={t?.table?.columns?.date ?? 'Date'}
                        value={new Date(analysis.createdAt).toLocaleDateString(isAr ? 'ar-EG' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                      />
                    </Grid>
                  </Grid>
                </Box>
              </CardContent>
            </Card>

            {/* ── CARD 2: Task Details ── */}
            {(analysis.taskDescription || analysis.locationName || analysis.notes) && (
              <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px' }}>
                <CardContent>
                  <SectionTitle icon='ri-file-list-line' label={t?.detail?.taskDetails ?? 'Task Details'} />
                  <Grid container spacing={2}>
                    {analysis.taskDescription && (
                      <Grid size={{ xs: 12 }}>
                        <DetailItem
                          icon='ri-align-left'
                          label={t?.detail?.description ?? 'Description'}
                          value={analysis.taskDescription}
                        />
                      </Grid>
                    )}
                    {analysis.locationName && (
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <DetailItem
                          icon='ri-map-pin-line'
                          label={t?.detail?.location ?? 'Location'}
                          value={analysis.locationName}
                        />
                      </Grid>
                    )}
                    {analysis.notes && (
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <DetailItem
                          icon='ri-question-answer-line'
                          label={t?.detail?.notes ?? 'Notes'}
                          value={analysis.notes}
                        />
                      </Grid>
                    )}
                  </Grid>
                </CardContent>
              </Card>
            )}

            {/* ── CARD 3: Parameters (converted values used by NIOSH equation) ── */}
            <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px' }}>
              <CardContent>
                <SectionTitle icon='ri-settings-4-line' label={t?.detail?.parameters ?? 'Parameters'} />
                <Grid container spacing={2}>
                  <Grid size={{ xs: 6, sm: 4, md: 3 }}>
                    <ParamBox label={t?.detail?.h ?? 'H (cm)'} value={safeFixed(analysis.h_cm, 2)} />
                  </Grid>
                  <Grid size={{ xs: 6, sm: 4, md: 3 }}>
                    <ParamBox label={t?.detail?.v ?? 'V (cm)'} value={safeFixed(analysis.v_cm, 2)} />
                  </Grid>
                  <Grid size={{ xs: 6, sm: 4, md: 3 }}>
                    <ParamBox label={t?.detail?.d ?? 'D (cm)'} value={safeFixed(analysis.d_cm, 2)} />
                  </Grid>
                  <Grid size={{ xs: 6, sm: 4, md: 3 }}>
                    <ParamBox label={t?.detail?.a ?? 'A (°)'} value={safeFixed(analysis.a_deg, 2)} />
                  </Grid>
                  <Grid size={{ xs: 6, sm: 4, md: 3 }}>
                    <ParamBox label={t?.detail?.f ?? 'F (lifts/min)'} value={safeFixed(analysis.f_perMin, 2)} />
                  </Grid>
                  <Grid size={{ xs: 6, sm: 4, md: 3 }}>
                    <ParamBox
                      label={t?.detail?.duration ?? 'Duration'}
                      value={safeFixed(analysis.durationHours, 2)}
                      unit={t?.detail?.hours ?? 'hrs'}
                    />
                  </Grid>
                  <Grid size={{ xs: 6, sm: 4, md: 3 }}>
                    <ParamBox
                      label={t?.detail?.coupling ?? 'Coupling'}
                      value={couplingLabel(analysis.coupling, t)}
                    />
                  </Grid>
                  <Grid size={{ xs: 6, sm: 4, md: 3 }}>
                    <ParamBox
                      label={t?.detail?.loadWeight ?? 'Load Weight'}
                      value={safeFixed(analysis.loadWeightKg, 2)}
                      unit={t?.detail?.kg ?? 'kg'}
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <Box sx={{ mt: 1 }}>
                      <Chip
                        label={`${t?.detail?.unitSystem ?? 'Unit System'}: ${unitSystemLabel(analysis.unitSystem, t)}`}
                        size='small'
                        variant='outlined'
                        sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                      />
                    </Box>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            {/* ── CARD 4: Multipliers ── */}
            {multipliersPresent && (
              <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px' }}>
                <CardContent>
                  <SectionTitle icon='ri-function-line' label={t?.detail?.multipliers ?? 'NIOSH Multipliers'} />
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 4, sm: 2 }}>
                      <ParamBox label='HM' value={safeFixed(analysis.hm, 3)} />
                    </Grid>
                    <Grid size={{ xs: 4, sm: 2 }}>
                      <ParamBox label='VM' value={safeFixed(analysis.vm, 3)} />
                    </Grid>
                    <Grid size={{ xs: 4, sm: 2 }}>
                      <ParamBox label='DM' value={safeFixed(analysis.dm, 3)} />
                    </Grid>
                    <Grid size={{ xs: 4, sm: 2 }}>
                      <ParamBox label='AM' value={safeFixed(analysis.am, 3)} />
                    </Grid>
                    <Grid size={{ xs: 4, sm: 2 }}>
                      <ParamBox label='FM' value={safeFixed(analysis.fm, 3)} />
                    </Grid>
                    <Grid size={{ xs: 4, sm: 2 }}>
                      <ParamBox label='CM' value={safeFixed(analysis.cm, 3)} />
                    </Grid>
                  </Grid>
                  <Box sx={{ mt: 2, px: 1.5, py: 1, borderRadius: '8px', bgcolor: 'info.lighter', display: 'flex', alignItems: 'center', gap: 1 }}>
                    <i className='ri-information-line' style={{ fontSize: 14, color: 'var(--mui-palette-info-main)' }} />
                    <Typography variant='caption' color='info.main' fontWeight={500}>
                      {t?.detail?.formula ?? 'RWL = LC × HM × VM × DM × AM × FM × CM  |  LI = Load Weight ÷ RWL'}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            )}

            {/* ── CARD 5: Results ── */}
            <Card elevation={0} sx={{ border: '2px solid', borderColor: `${severity}.main`, borderRadius: '14px', overflow: 'hidden' }}>
              <Box
                sx={{
                  px: 2.5, py: 1.5,
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  borderBottom: '1px solid', borderColor: `${severity}.light`,
                  bgcolor: theme =>
                    theme.palette.mode === 'dark'
                      ? `rgba(var(--mui-palette-${severity}-mainChannel) / 0.08)`
                      : `${severity}.lighter`
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <i className={getRiskIcon(analysis.lRiskStatus)} style={{ fontSize: 20, color: `var(--mui-palette-${severity}-main)` }} />
                  <Typography variant='subtitle1' fontWeight={700} color={`${severity}.main`}>
                    {t?.result?.title ?? 'Calculation Result'}
                  </Typography>
                </Box>
                <Chip
                  label={riskLabel}
                  color={getRiskChipColor(analysis.lRiskStatus)}
                  size='small'
                  icon={<i className={getRiskIcon(analysis.lRiskStatus)} style={{ fontSize: 12 }} />}
                  sx={{ fontWeight: 700, fontSize: '0.75rem' }}
                />
              </Box>
              <CardContent sx={{ p: 2.5 }}>
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr 1fr', sm: '1fr 1fr 1fr' },
                    gap: 2
                  }}
                >
                  <Box
                    sx={{
                      textAlign: 'center', p: 2, borderRadius: '10px', bgcolor: 'background.paper',
                      border: '1px solid', borderColor: 'divider'
                    }}
                  >
                    <Typography variant='h3' fontWeight={800} color={getLiColor(analysis.li)} sx={{ lineHeight: 1.1 }}>
                      {safeFixed(analysis.li, 2)}
                    </Typography>
                    <Typography variant='caption' color='text.secondary' fontWeight={600} display='block' sx={{ mt: 0.5 }}>
                      {t?.result?.liftingIndex ?? 'Lifting Index (LI)'}
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      textAlign: 'center', p: 2, borderRadius: '10px', bgcolor: 'background.paper',
                      border: '1px solid', borderColor: 'divider'
                    }}
                  >
                    <Typography variant='h3' fontWeight={800} color='primary.main' sx={{ lineHeight: 1.1 }}>
                      {safeFixed(analysis.rwL_Kg, 2)}
                    </Typography>
                    <Typography variant='caption' color='text.secondary' fontWeight={600} display='block' sx={{ mt: 0.5 }}>
                      {t?.result?.rwl ?? 'RWL (kg)'}
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      textAlign: 'center', p: 2, borderRadius: '10px', bgcolor: 'background.paper',
                      border: '1px solid', borderColor: 'divider',
                      gridColumn: { xs: '1 / -1', sm: 'auto' }
                    }}
                  >
                    <Box sx={{ display: 'flex', justifyContent: 'center', mb: 0.5 }}>
                      <i className={getRiskIcon(analysis.lRiskStatus)} style={{ fontSize: 28, color: `var(--mui-palette-${severity}-main)` }} />
                    </Box>
                    <Typography variant='caption' color='text.secondary' fontWeight={600} display='block'>
                      {t?.result?.riskLevel ?? 'Risk Level'}
                    </Typography>
                    <Typography variant='body2' color={`${severity}.main`} fontWeight={700} display='block' sx={{ mt: 0.25 }}>
                      {riskLabel}
                    </Typography>
                  </Box>
                </Box>

                {/* LI Legend */}
                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mt: 2, flexWrap: 'wrap' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: 'success.main' }} />
                    <Typography variant='caption' color='text.secondary'>{t?.detail?.legend?.safe ?? 'LI < 1 — Safe'}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: 'warning.main' }} />
                    <Typography variant='caption' color='text.secondary'>{t?.detail?.legend?.moderate ?? '1 ≤ LI ≤ 3 — Moderate'}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: 'error.main' }} />
                    <Typography variant='caption' color='text.secondary'>{t?.detail?.legend?.high ?? 'LI > 3 — High Risk'}</Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Stack>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default ViewNioshModal
