'use client'

/**
 * Report Generator — 4-Step Wizard
 *
 * Step 1 — Category   : Pick a report category (grid of cards)
 * Step 2 — Report     : Pick a specific report type from the category
 * Step 3 — Configure  : Choose template (if any), output format, title, and fill parameters
 * Step 4 — Review     : Summary of all selections before generating
 *
 * All generation goes through reportExecutionEngine — no direct axios calls here.
 */

import { useEffect, useState } from 'react'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import CircularProgress from '@mui/material/CircularProgress'
import Alert from '@mui/material/Alert'
import Snackbar from '@mui/material/Snackbar'
import Chip from '@mui/material/Chip'
import Divider from '@mui/material/Divider'
import Stepper from '@mui/material/Stepper'
import Step from '@mui/material/Step'
import StepLabel from '@mui/material/StepLabel'
import { useTheme } from '@mui/material/styles'

import { useLocale } from '@/app/[lang]/(modules)/risk-management/_context/LocaleContext'
import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import { getDepartmentsCached } from '@/services/sharedCacheUtils'
import { generateAndDownload, decodeArrayBufferError } from '@/services/reportExecutionEngine'
import { createReport } from '@/services/reportService'
import { validateGeneratorSelection } from '@/utils/reportValidation'
import { useReportsTranslations } from '@/hooks/useReportsTranslations'
import { REPORT_TAXONOMY } from '@/configs/reportTaxonomy'
import type { ReportCategory, ReportDefinition } from '@/configs/reportTaxonomy'
import type { ReportTemplate } from '@/types/reports'
import type { Department } from '@/server/queries/lookupQueries'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

interface Props {
  ssrTemplates?: ReportTemplate[]
}

const CSV_FORMAT = { value: 2, label: 'CSV', icon: 'ri-file-text-line', color: '#008FFB', bg: '#008FFB15' }

// ─── Dynamic field renderer ───────────────────────────────────────────────────

interface DynamicFieldProps {
  paramKey: string
  value: string
  onChange: (key: string, value: string) => void
  departments: Department[]
  sites: Array<{ id: string; name: string; nameAr?: string }>
  locale: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  t?: any
}

const DynamicField = ({ paramKey, value, onChange, departments, sites, locale, t }: DynamicFieldProps) => {
  const key = paramKey.toLowerCase()
  const label = paramKey.replace(/([A-Z])/g, ' $1').trim()

  if (key === 'startdate') {
    return (
      <TextField
        fullWidth
        label={t?.generator?.fields?.startDate ?? 'Start Date'}
        type='date'
        value={value}
        onChange={e => onChange(paramKey, e.target.value)}
        slotProps={{ inputLabel: { shrink: true } }}
        size='small'
      />
    )
  }

  if (key === 'enddate') {
    return (
      <TextField
        fullWidth
        label={t?.generator?.fields?.endDate ?? 'End Date'}
        type='date'
        value={value}
        onChange={e => onChange(paramKey, e.target.value)}
        slotProps={{ inputLabel: { shrink: true } }}
        size='small'
      />
    )
  }

  if (key === 'departmentid') {
    return (
      <TextField
        fullWidth
        select
        label={t?.generator?.fields?.departmentId ?? 'Department'}
        value={value}
        onChange={e => onChange(paramKey, e.target.value)}
        size='small'
      >
        <MenuItem value=''>{t?.common?.allDepartments ?? 'All Departments'}</MenuItem>
        {departments.map(d => (
          <MenuItem key={d.id} value={d.id}>
            {locale === 'ar' && d.nameAr ? d.nameAr : d.name}
          </MenuItem>
        ))}
      </TextField>
    )
  }

  if (key === 'locationid') {
    return (
      <TextField
        fullWidth
        select
        label={t?.generator?.fields?.locationId ?? 'Location'}
        value={value}
        onChange={e => onChange(paramKey, e.target.value)}
        size='small'
      >
        <MenuItem value=''>{t?.generator?.allLocations ?? 'All Locations'}</MenuItem>
        {sites.map(s => (
          <MenuItem key={s.id} value={s.id}>
            {locale === 'ar' && s.nameAr ? s.nameAr : s.name}
          </MenuItem>
        ))}
      </TextField>
    )
  }

  
return (
    <TextField fullWidth label={label} value={value} onChange={e => onChange(paramKey, e.target.value)} size='small' />
  )
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function resolveParamKeys(template: ReportTemplate | null, report: ReportDefinition | null): string[] {
  if (template?.requiredParameters?.length) return template.requiredParameters
  if (report?.parameterSchema) return Object.keys(report.parameterSchema)
  
return []
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function friendlyParamLabel(key: string, t?: any): string {
  const map: Record<string, string> = {
    startdate: t?.generator?.fields?.startDate ?? 'Start Date',
    enddate: t?.generator?.fields?.endDate ?? 'End Date',
    departmentid: t?.generator?.fields?.departmentId ?? 'Department',
    locationid: t?.generator?.fields?.locationId ?? 'Location'
  }

  
return map[key.toLowerCase()] ?? key.replace(/([A-Z])/g, ' $1').trim()
}

// ─── Step indicator ───────────────────────────────────────────────────────────

const WizardStepIcon = ({ step, active, completed }: { step: number; active: boolean; completed: boolean }) => (
  <Box
    sx={{
      width: 36,
      height: 36,
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      bgcolor: completed ? '#008FFB' : active ? '#008FFB' : 'action.disabledBackground',
      color: completed || active ? '#fff' : 'text.disabled',
      fontWeight: 700,
      fontSize: '0.85rem',
      flexShrink: 0,
      transition: 'all 0.25s',
      boxShadow: active ? '0 0 0 4px #008FFB25' : 'none'
    }}
  >
    {completed ? <i className='ri-check-line' style={{ fontSize: 16 }} /> : step}
  </Box>
)

// ─── Main component ───────────────────────────────────────────────────────────

const ReportGeneratorView = ({ ssrTemplates = [] }: Props) => {
  const t = useReportsTranslations()
  const theme = useTheme()
  const isRtl = theme.direction === 'rtl'
  const wizardSteps = [t?.generator?.step1 ?? 'Category', t?.generator?.step2 ?? 'Report', t?.generator?.step3 ?? 'Parameters', t?.generator?.step4 ?? 'Review']

  // Wizard step: 0=Category, 1=Report, 2=Configure, 3=Review
  const [step, setStep] = useState(0)

  const [selectedCategory, setSelectedCategory] = useState<ReportCategory | null>(null)
  const [selectedReport, setSelectedReport] = useState<ReportDefinition | null>(null)
  const [selectedTemplate, setSelectedTemplate] = useState<ReportTemplate | null>(null)
  const [allTemplates, setAllTemplates] = useState<ReportTemplate[]>(ssrTemplates)
  const format = 2
  const [title, setTitle] = useState('')
  const [parameters, setParameters] = useState<Record<string, string>>({})
  const [generating, setGenerating] = useState(false)
  const [departments, setDepartments] = useState<Department[]>([])
  const locale = useLocale()
  const [sites, setSites] = useState<Array<{ id: string; name: string; nameAr?: string }>>([])

  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  // CSR fallback for templates
  useEffect(() => {
    if (ssrTemplates.length === 0) {
      axiosInstance
        .get(ENDPOINT_PATHS.reports.templates.list, { params: { Page: 1, PageSize: 100, isActive: true } })
        .then(r => {
          const raw = r.data

          setAllTemplates(Array.isArray(raw) ? raw : (raw?.items ?? []))
        })
        .catch(() => {})
    }
  }, [ssrTemplates])

  // Fetch lookup data
  useEffect(() => {
    getDepartmentsCached()
      .then(setDepartments)
      .catch(() => {})
    axiosInstance
      .get(ENDPOINT_PATHS.sites, { params: { Page: 1, PageSize: 500 } })
      .then(r => setSites(r.data?.items ?? []))
      .catch(() => {})
  }, [])

  const filteredTemplates =
    selectedReport?.apiType !== undefined
      ? allTemplates.filter(tmpl => tmpl.type === selectedReport.apiType)
      : allTemplates

  const activeParamKeys = resolveParamKeys(selectedTemplate, selectedReport)

  // ─── Navigation ─────────────────────────────────────────────────────────────

  const goToStep = (n: number) => setStep(n)

  const handleCategorySelect = (cat: ReportCategory) => {
    setSelectedCategory(cat)
    setSelectedReport(null)
    setSelectedTemplate(null)
    setParameters({})
    setTitle('')
    setStep(1)
  }

  const handleReportSelect = (report: ReportDefinition) => {
    setSelectedReport(report)
    setSelectedTemplate(null)
    setTitle('')
    const paramKeys = report.parameterSchema ? Object.keys(report.parameterSchema) : []
    const initial: Record<string, string> = {}

    paramKeys.forEach(p => {
      initial[p] = ''
    })
    setParameters(initial)

    // Auto-select if exactly one template matches
    const matching =
      report.apiType !== undefined ? allTemplates.filter(tmpl => tmpl.type === report.apiType) : allTemplates

    if (matching.length === 1) {
      const tmpl = matching[0]

      setSelectedTemplate(tmpl)
      const tmplInitial: Record<string, string> = {}

      tmpl.requiredParameters?.forEach(p => {
        tmplInitial[p] = ''
      })
      setParameters(tmplInitial)
    }

    setStep(2)
  }

  const handleTemplateSelect = (template: ReportTemplate | null) => {
    setSelectedTemplate(template)

    if (!template) {
      setParameters({})
      
return
    }

    const initial: Record<string, string> = {}

    template.requiredParameters?.forEach(p => {
      initial[p] = ''
    })
    setParameters(initial)
  }

  const handleParamChange = (key: string, value: string) => {
    setParameters(prev => ({ ...prev, [key]: value }))
  }

  const canProceedToReview = (): boolean => {
    if (!selectedReport) return false
    if (filteredTemplates.length > 0 && !selectedTemplate) return false
    
return true
  }

  // ─── Generate ────────────────────────────────────────────────────────────────

  const handleGenerate = async () => {
    if (!selectedReport) return

    if (selectedTemplate) {
      const validationError = validateGeneratorSelection(selectedTemplate, selectedReport)

      if (validationError) {
        setSnackbar({ open: true, message: validationError, severity: 'error' })
        
return
      }
    }

    setGenerating(true)

    try {
      const params: Record<string, unknown> = Object.fromEntries(Object.entries(parameters).filter(([, v]) => v !== ''))
      const baseName = title || selectedTemplate?.name || selectedReport.name || selectedReport.code

      await generateAndDownload(
        {
          reportCode: selectedReport.code,
          apiType: selectedReport.apiType,
          parameters: params,
          format,
          title: title || undefined
        },
        baseName
      )

      await createReport({
        type: selectedReport.apiType ?? 0,
        title: title || selectedReport.name,
        titleAr: title || selectedReport.nameAr,
        startDate: (params.StartDate as string) || new Date().toISOString(),
        endDate: (params.EndDate as string) || new Date().toISOString(),
        departmentId: params.DepartmentId as string | undefined,
        locationId: params.LocationId as string | undefined,
        format
      })

      setSnackbar({ open: true, message: t?.generator?.snackbar?.success ?? 'Report generated and downloaded successfully', severity: 'success' })
    } catch (err) {
      const msg = decodeArrayBufferError(err)

      setSnackbar({
        open: true,
        message: msg.startsWith('[ReportExecutionEngine]') ? (t?.generator?.snackbar?.unsupported ?? 'This report type is not yet supported') : msg,
        severity: 'error'
      })
    } finally {
      setGenerating(false)
    }
  }

  const handleReset = () => {
    setStep(0)
    setSelectedCategory(null)
    setSelectedReport(null)
    setSelectedTemplate(null)
    setParameters({})
    setTitle('')
  }

  // ─── Render ──────────────────────────────────────────────────────────────────

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }} suppressHydrationWarning>
      {/* ── Page header ── */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: '12px',
              bgcolor: '#008FFB15',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <i className='ri-file-chart-line' style={{ fontSize: 22, color: '#008FFB' }} />
          </Box>
          <Box>
            <Typography variant='h5' fontWeight={700}>
              {t?.generator?.title ?? 'Generate Report'}
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              {t?.generator?.subtitle ?? 'Follow the steps to build and download your report'}
            </Typography>
          </Box>
        </Box>
        {step > 0 && (
          <Button
            variant='outlined'
            size='small'
            startIcon={<i className='ri-restart-line' />}
            onClick={handleReset}
            sx={{ textTransform: 'none', borderRadius: '8px', fontWeight: 600 }}
          >
            {t?.generator?.startOver ?? 'Start Over'}
          </Button>
        )}
      </Box>

      {/* ── Wizard stepper ── */}
      <Card
        elevation={0}
        sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '16px', overflow: 'hidden' }}
      >
        <Box sx={{ px: { xs: 2, sm: 4 }, py: 3, bgcolor: 'action.hover' }}>
          <Stepper activeStep={step} alternativeLabel>
            {wizardSteps.map((label, idx) => (
              <Step key={label} completed={idx < step}>
                <StepLabel
                  StepIconComponent={() => (
                    <WizardStepIcon step={idx + 1} active={step === idx} completed={idx < step} />
                  )}
                  sx={{
                    '& .MuiStepLabel-label': {
                      fontWeight: step === idx ? 700 : 400,
                      color: step >= idx ? 'text.primary' : 'text.disabled',
                      fontSize: '0.8rem',
                      mt: 0.5
                    }
                  }}
                >
                  {label}
                </StepLabel>
              </Step>
            ))}
          </Stepper>
        </Box>

        {/* ── Step content ── */}
        <CardContent sx={{ p: { xs: 2, sm: 4 } }}>
          {/* ════════════════════════════════════════════════════════
              STEP 0 — Category Selection
          ════════════════════════════════════════════════════════ */}
          {step === 0 && (
            <Box>
              <Typography variant='body1' fontWeight={600} sx={{ mb: 0.5 }}>
                {t?.generator?.selectCategory ?? 'Select a Report Category'}
              </Typography>
              <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
                {t?.generator?.selectCategoryHint ?? 'Choose the domain that best matches the report you need'}
              </Typography>
              <Grid container spacing={2}>
                {REPORT_TAXONOMY.map(cat => (
                  <Grid key={cat.key} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                    <Box
                      onClick={() => handleCategorySelect(cat)}
                      sx={{
                        p: 2.5,
                        borderRadius: '14px',
                        border: '1.5px solid',
                        borderColor: 'divider',
                        cursor: 'pointer',
                        transition: 'all 0.18s',
                        position: 'relative',
                        overflow: 'hidden',
                        '&:hover': {
                          borderColor: cat.color,
                          boxShadow: `0 6px 20px ${cat.color}20`,
                          transform: 'translateY(-3px)'
                        }
                      }}
                    >
                      {/* Ghost icon */}
                      <Box sx={{ position: 'absolute', bottom: -12, right: -12, opacity: 0.06, pointerEvents: 'none' }}>
                        <i className={cat.icon} style={{ fontSize: 80, color: cat.color }} />
                      </Box>
                      <Box
                        sx={{
                          width: 46,
                          height: 46,
                          borderRadius: '12px',
                          bgcolor: `${cat.color}15`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          mb: 1.5
                        }}
                      >
                        <i className={cat.icon} style={{ fontSize: 22, color: cat.color }} />
                      </Box>
                      <Typography variant='body2' fontWeight={700} sx={{ mb: 0.25 }}>
                        {cat.name}
                      </Typography>
                      <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mb: 1 }}>
                        {cat.nameAr}
                      </Typography>
                      <Chip
                        label={cat.reports.length === 1 ? (t?.generator?.reportCountSingular ?? '1 report') : (t?.generator?.reportCount?.replace('{count}', String(cat.reports.length)) ?? `${cat.reports.length} reports`)}
                        size='small'
                        sx={{
                          bgcolor: `${cat.color}15`,
                          color: cat.color,
                          fontWeight: 700,
                          fontSize: '0.65rem',
                          height: 20
                        }}
                      />
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}

          {/* ════════════════════════════════════════════════════════
              STEP 1 — Report Type Selection
          ════════════════════════════════════════════════════════ */}
          {step === 1 && selectedCategory && (
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                <Box
                  sx={{
                    width: 32,
                    height: 32,
                    borderRadius: '8px',
                    bgcolor: `${selectedCategory.color}15`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  <i className={selectedCategory.icon} style={{ fontSize: 16, color: selectedCategory.color }} />
                </Box>
                <Typography variant='body1' fontWeight={700}>
                  {selectedCategory.name}
                </Typography>
              </Box>
              <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
                {t?.generator?.selectReportHint ?? 'Select the specific report type you want to generate'}
              </Typography>
              <Grid container spacing={2}>
                {selectedCategory.reports.map(report => (
                  <Grid key={report.code} size={{ xs: 12, sm: 6 }}>
                    <Box
                      onClick={() => handleReportSelect(report)}
                      sx={{
                        p: 2.5,
                        borderRadius: '14px',
                        border: '1.5px solid',
                        borderColor: 'divider',
                        cursor: 'pointer',
                        transition: 'all 0.18s',
                        height: '100%',
                        '&:hover': {
                          borderColor: selectedCategory.color,
                          boxShadow: `0 4px 16px ${selectedCategory.color}18`,
                          transform: 'translateY(-2px)'
                        }
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          justifyContent: 'space-between',
                          gap: 1,
                          mb: 1
                        }}
                      >
                        <Chip
                          label={report.code}
                          size='small'
                          sx={{
                            bgcolor: `${selectedCategory.color}15`,
                            color: selectedCategory.color,
                            fontWeight: 700,
                            fontSize: '0.6rem',
                            height: 20
                          }}
                        />
                        {report.prebuiltKey && (
                          <Chip
                            label={t?.generator?.ready ?? 'Ready'}
                            size='small'
                            color='success'
                            variant='outlined'
                            sx={{ fontSize: '0.6rem', height: 20 }}
                          />
                        )}
                      </Box>
                      <Typography variant='body2' fontWeight={700} sx={{ mb: 0.25 }}>
                        {report.name}
                      </Typography>
                      <Typography variant='caption' color='text.secondary'>
                        {report.nameAr}
                      </Typography>
                      {report.parameterSchema && (
                        <Box sx={{ mt: 1.5, display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                          {Object.keys(report.parameterSchema).map(p => (
                            <Chip
                              key={p}
                              label={friendlyParamLabel(p, t)}
                              size='small'
                              variant='outlined'
                              sx={{ fontSize: '0.6rem', height: 18, color: 'text.secondary' }}
                            />
                          ))}
                        </Box>
                      )}
                    </Box>
                  </Grid>
                ))}
              </Grid>
              <Box sx={{ display: 'flex', justifyContent: 'flex-start', mt: 3 }}>
                <Button
                  variant='outlined'
                  startIcon={<i className={isRtl ? 'ri-arrow-right-line' : 'ri-arrow-left-line'} />}
                  onClick={() => goToStep(0)}
                  sx={{ textTransform: 'none', borderRadius: '8px', fontWeight: 600 }}
                >
                  {t?.generator?.backToCategories ?? 'Back to Categories'}
                </Button>
              </Box>
            </Box>
          )}

          {/* ════════════════════════════════════════════════════════
              STEP 2 — Configure (template, format, title, params)
          ════════════════════════════════════════════════════════ */}
          {step === 2 && selectedReport && selectedCategory && (
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                <Chip
                  label={selectedReport.code}
                  size='small'
                  sx={{
                    bgcolor: `${selectedCategory.color}15`,
                    color: selectedCategory.color,
                    fontWeight: 700,
                    fontSize: '0.65rem'
                  }}
                />
                <Typography variant='body1' fontWeight={700}>
                  {selectedReport.name}
                </Typography>
              </Box>
              <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
                {t?.generator?.configureHint ?? 'Configure your report — choose a template, output format, and fill in the required fields'}
              </Typography>

              <Grid container spacing={3}>
                {/* ── Template selector ── */}
                {filteredTemplates.length > 0 && (
                  <Grid size={{ xs: 12 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                      <i className='ri-file-list-3-line' style={{ fontSize: 16, color: '#008FFB' }} />
                      <Typography variant='body2' fontWeight={700}>
                        {t?.generator?.templateLabel ?? 'Template'}
                      </Typography>
                      <Typography variant='caption' color='error.main' fontWeight={700}>
                        *
                      </Typography>
                      {!selectedTemplate && (
                        <Chip
                          label={t?.generator?.templateRequiredHint ?? 'Required'}
                          size='small'
                          color='warning'
                          variant='outlined'
                          sx={{ fontSize: '0.6rem', height: 18 }}
                        />
                      )}
                    </Box>
                    <Grid container spacing={1.5}>
                      {filteredTemplates.map(tmpl => {
                        const isSelected = selectedTemplate?.id === tmpl.id

                        
return (
                          <Grid key={tmpl.id} size={{ xs: 12, sm: 6 }}>
                            <Box
                              onClick={() => handleTemplateSelect(isSelected ? null : tmpl)}
                              sx={{
                                p: 2,
                                borderRadius: '12px',
                                border: '1.5px solid',
                                cursor: 'pointer',
                                transition: 'all 0.15s',
                                borderColor: isSelected ? '#008FFB' : 'divider',
                                bgcolor: isSelected ? '#008FFB08' : 'transparent',
                                '&:hover': { borderColor: '#008FFB', bgcolor: '#008FFB05' }
                              }}
                            >
                              <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                                <Box sx={{ flex: 1, minWidth: 0 }}>
                                  <Typography variant='body2' fontWeight={700}>
                                    {tmpl.name}
                                  </Typography>
                                  {tmpl.nameAr && (
                                    <Typography variant='caption' color='text.secondary' sx={{ display: 'block' }}>
                                      {tmpl.nameAr}
                                    </Typography>
                                  )}
                                </Box>
                                <Box
                                  sx={{
                                    width: 22,
                                    height: 22,
                                    borderRadius: '50%',
                                    border: '2px solid',
                                    borderColor: isSelected ? '#008FFB' : 'divider',
                                    bgcolor: isSelected ? '#008FFB' : 'transparent',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                    ml: 1
                                  }}
                                >
                                  {isSelected && (
                                    <i className='ri-check-line' style={{ fontSize: 12, color: '#fff' }} />
                                  )}
                                </Box>
                              </Box>
                              {tmpl.requiredParameters?.length > 0 && (
                                <Box sx={{ mt: 1, display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                                  {tmpl.requiredParameters.map(p => (
                                    <Chip
                                      key={p}
                                      label={friendlyParamLabel(p, t)}
                                      size='small'
                                      variant='outlined'
                                      sx={{ fontSize: '0.6rem', height: 18, color: 'text.secondary' }}
                                    />
                                  ))}
                                </Box>
                              )}
                            </Box>
                          </Grid>
                        )
                      })}
                    </Grid>
                    <Divider sx={{ mt: 3 }} />
                  </Grid>
                )}

                {/* ── Report title ── */}
                <Grid size={{ xs: 12 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                    <i className='ri-text' style={{ fontSize: 16, color: '#008FFB' }} />
                    <Typography variant='body2' fontWeight={700}>
                      {t?.generator?.reportTitle ?? 'Report Title (optional)'}
                    </Typography>
                  </Box>
                  <TextField
                    fullWidth
                    size='small'
                    placeholder={locale === 'ar' ? (selectedTemplate?.nameAr || selectedReport.nameAr || selectedTemplate?.name || selectedReport.name) : (selectedTemplate?.name || selectedReport.name)}
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: '10px' } }}
                  />
                </Grid>

                {/* ── Dynamic parameter fields ── */}
                {activeParamKeys.length > 0 && (
                  <Grid size={{ xs: 12 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                      <i className='ri-filter-3-line' style={{ fontSize: 16, color: '#008FFB' }} />
                      <Typography variant='body2' fontWeight={700}>
                        {t?.generator?.reportParameters ?? 'Report Parameters'}
                      </Typography>
                    </Box>
                    <Grid container spacing={2}>
                      {activeParamKeys.map(param => (
                        <Grid key={param} size={{ xs: 12, sm: 6 }}>
                          <DynamicField
                            paramKey={param}
                            value={parameters[param] ?? ''}
                            onChange={handleParamChange}
                            departments={departments}
                            sites={sites}
                            locale={locale}
                            t={t}
                          />
                        </Grid>
                      ))}
                    </Grid>
                  </Grid>
                )}
              </Grid>

              {/* Navigation */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
                <Button
                  variant='outlined'
                  startIcon={<i className={isRtl ? 'ri-arrow-right-line' : 'ri-arrow-left-line'} />}
                  onClick={() => goToStep(1)}
                  sx={{ textTransform: 'none', borderRadius: '8px', fontWeight: 600 }}
                >
                  {t?.generator?.back ?? 'Back'}
                </Button>
                <Button
                  variant='contained'
                  endIcon={<i className={isRtl ? 'ri-arrow-left-line' : 'ri-arrow-right-line'} />}
                  disabled={!canProceedToReview()}
                  onClick={() => goToStep(3)}
                  sx={{ textTransform: 'none', borderRadius: '8px', fontWeight: 600, px: 3 }}
                >
                  {t?.generator?.reviewReport ?? 'Review Report'}
                </Button>
              </Box>
            </Box>
          )}

          {/* ════════════════════════════════════════════════════════
              STEP 3 — Review & Generate
          ════════════════════════════════════════════════════════ */}
          {step === 3 && selectedReport && selectedCategory && (
            <Box>
              <Typography variant='body1' fontWeight={700} sx={{ mb: 0.5 }}>
                {t?.generator?.reviewTitle ?? 'Review Your Report'}
              </Typography>
              <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
                {t?.generator?.reviewHint ?? 'Confirm the details below, then click Generate to download your report'}
              </Typography>

              <Grid container spacing={2.5}>
                {/* Summary card */}
                <Grid size={{ xs: 12, md: 7 }}>
                  <Box sx={{ borderRadius: '14px', border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
                    {/* Category + Report */}
                    <Box
                      sx={{
                        p: 2.5,
                        bgcolor: `${selectedCategory.color}08`,
                        borderBottom: '1px solid',
                        borderColor: 'divider'
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Box
                          sx={{
                            width: 42,
                            height: 42,
                            borderRadius: '10px',
                            bgcolor: `${selectedCategory.color}20`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}
                        >
                          <i
                            className={selectedCategory.icon}
                            style={{ fontSize: 20, color: selectedCategory.color }}
                          />
                        </Box>
                        <Box>
                          <Typography
                            variant='caption'
                            color='text.secondary'
                            fontWeight={600}
                            sx={{ textTransform: 'uppercase', letterSpacing: '0.5px' }}
                          >
                            {selectedCategory.name}
                          </Typography>
                          <Typography variant='body1' fontWeight={700}>
                            {selectedReport.name}
                          </Typography>
                          <Typography variant='caption' color='text.secondary'>
                            {selectedReport.nameAr}
                          </Typography>
                        </Box>
                      </Box>
                    </Box>

                    {/* Details rows */}
                    {[
                      {
                        icon: 'ri-file-list-3-line',
                        label: t?.generator?.templateLabel ?? 'Template',
                        value: selectedTemplate
                          ? selectedTemplate.name
                          : filteredTemplates.length === 0
                            ? (t?.generator?.noTemplateRequired ?? 'No template required')
                            : '—',
                        color: selectedTemplate ? '#008FFB' : 'text.secondary'
                      },
                      {
                        icon: CSV_FORMAT.icon,
                        label: t?.generator?.outputFormat ?? 'Output Format',
                        value: t?.enums?.format?.[String(CSV_FORMAT.value)] ?? CSV_FORMAT.label,
                        color: CSV_FORMAT.color
                      },
                      {
                        icon: 'ri-text',
                        label: t?.generator?.reportTitle ?? 'Report Title',
                        value: title || selectedTemplate?.name || selectedReport.name,
                        color: 'text.primary'
                      }
                    ].map((row, i) => (
                      <Box
                        key={i}
                        sx={{
                          px: 2.5,
                          py: 1.75,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 2,
                          borderBottom: '1px solid',
                          borderColor: 'divider'
                        }}
                      >
                        <Box
                          sx={{
                            width: 32,
                            height: 32,
                            borderRadius: '8px',
                            bgcolor: 'action.hover',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}
                        >
                          <i
                            className={row.icon}
                            style={{
                              fontSize: 15,
                              color: typeof row.color === 'string' && row.color.startsWith('#') ? row.color : undefined
                            }}
                          />
                        </Box>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography variant='caption' color='text.secondary' fontWeight={600}>
                            {row.label}
                          </Typography>
                          <Typography variant='body2' fontWeight={600} color={row.color} noWrap>
                            {row.value}
                          </Typography>
                        </Box>
                      </Box>
                    ))}

                    {/* Parameters */}
                    {activeParamKeys.length > 0 && (
                      <Box sx={{ px: 2.5, py: 1.75 }}>
                        <Typography
                          variant='caption'
                          color='text.secondary'
                          fontWeight={600}
                          sx={{ display: 'block', mb: 1 }}
                        >
                          {t?.generator?.reportParameters ?? 'Parameters'}
                        </Typography>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}>
                          {activeParamKeys.map(key => {
                            const val = parameters[key]

                            
return (
                              <Box
                                key={key}
                                sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}
                              >
                                <Typography variant='caption' color='text.secondary'>
                                  {friendlyParamLabel(key, t)}
                                </Typography>
                                <Typography
                                  variant='caption'
                                  fontWeight={600}
                                  color={val ? 'text.primary' : 'text.disabled'}
                                >
                                  {val || (t?.generator?.notSpecified ?? 'Not specified')}
                                </Typography>
                              </Box>
                            )
                          })}
                        </Box>
                      </Box>
                    )}
                  </Box>
                </Grid>

                {/* Action panel */}
                <Grid size={{ xs: 12, md: 5 }}>
                  <Box
                    sx={{
                      borderRadius: '14px',
                      border: '1px solid',
                      borderColor: 'divider',
                      p: 3,
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 2
                    }}
                  >
                    <Box>
                      <Typography variant='body2' fontWeight={700} sx={{ mb: 0.5 }}>
                        {t?.generator?.readyToGenerate ?? 'Ready to generate?'}
                      </Typography>
                      <Typography variant='caption' color='text.secondary'>
                        {t?.generator?.generateHint ?? 'Your report will be generated and downloaded automatically to your device.'}
                      </Typography>
                    </Box>

                    <Divider />

                    {/* Format badge */}
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5,
                        p: 1.5,
                        borderRadius: '10px',
                        bgcolor: `${CSV_FORMAT.color}10`,
                        border: '1px solid',
                        borderColor: `${CSV_FORMAT.color}30`
                      }}
                    >
                      <i
                        className={CSV_FORMAT.icon}
                        style={{ fontSize: 28, color: CSV_FORMAT.color }}
                      />
                      <Box>
                        <Typography variant='caption' color='text.secondary'>
                          {t?.generator?.fileFormat ?? 'File format'}
                        </Typography>
                        <Typography variant='body2' fontWeight={700} color={CSV_FORMAT.color}>
                          {t?.generator?.csvDocument ?? 'CSV Document'}
                        </Typography>
                      </Box>
                    </Box>

                    <Box sx={{ mt: 'auto', display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                      <PermissionGate permission={PERMISSIONS.REPORTS.EXPORT}>
                        <Button
                          fullWidth
                          variant='contained'
                          size='large'
                          onClick={handleGenerate}
                          disabled={generating}
                          startIcon={
                            generating ? (
                              <CircularProgress size={18} color='inherit' />
                            ) : (
                              <i className='ri-download-cloud-2-line' />
                            )
                          }
                          sx={{
                            textTransform: 'none',
                            fontWeight: 700,
                            borderRadius: '10px',
                            py: 1.5,
                            fontSize: '0.95rem'
                          }}
                        >
                          {generating ? (t?.common?.generating ?? 'Generating…') : (t?.generator?.generateButton ?? 'Generate & Download')}
                        </Button>
                      </PermissionGate>
                      <Button
                        fullWidth
                        variant='outlined'
                        startIcon={<i className={isRtl ? 'ri-arrow-right-line' : 'ri-arrow-left-line'} />}
                        onClick={() => goToStep(2)}
                        disabled={generating}
                        sx={{ textTransform: 'none', borderRadius: '10px', fontWeight: 600 }}
                      >
                        {t?.generator?.backToConfigure ?? 'Back to Configure'}
                      </Button>
                    </Box>
                  </Box>
                </Grid>
              </Grid>
            </Box>
          )}
        </CardContent>
      </Card>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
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

export default ReportGeneratorView
