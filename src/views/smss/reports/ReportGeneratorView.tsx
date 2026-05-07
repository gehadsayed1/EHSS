'use client'

/**
 * Report Generator — Taxonomy-Driven 3-Step Flow.
 *
 * Step 1: Category selection (from REPORT_TAXONOMY)
 * Step 2: Report selection (filtered by selected category)
 * Step 3: Parameters + format → generate → blob download
 *
 * Templates are OPTIONAL. When no template exists for a report type,
 * the generator falls back to the report's parameterSchema from taxonomy.
 * The user is never blocked by missing templates.
 *
 * Blob uses arraybuffer + Content-Type header so PDFs open correctly.
 */

import { useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import CardHeader from '@mui/material/CardHeader'
import Grid from '@mui/material/Grid'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import CircularProgress from '@mui/material/CircularProgress'
import Alert from '@mui/material/Alert'
import Snackbar from '@mui/material/Snackbar'
import Chip from '@mui/material/Chip'
import Divider from '@mui/material/Divider'
import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import { getDepartmentsCached } from '@/services/sharedCacheUtils'
import { generateAndDownload, decodeArrayBufferError } from '@/services/reportExecutionEngine'
import { validateGeneratorSelection } from '@/utils/reportValidation'
import { useReportsTranslations } from '@/hooks/useReportsTranslations'
import { REPORT_TAXONOMY } from '@/configs/reportTaxonomy'
import type { ReportCategory, ReportDefinition } from '@/configs/reportTaxonomy'
import type { ReportTemplate } from '@/types/reports'
import type { Department } from '@/server/queries/lookupQueries'

interface Props {
  ssrTemplates?: ReportTemplate[]
}

const FORMAT_OPTIONS = [
  { value: 0, label: 'PDF', icon: 'ri-file-pdf-line', color: '#FF4560' },
  { value: 1, label: 'Excel', icon: 'ri-file-excel-line', color: '#00E396' },
  { value: 2, label: 'CSV', icon: 'ri-file-text-line', color: '#008FFB' }
]

// ─── Step badge ───────────────────────────────────────────────────────────────

const StepBadge = ({ number, active }: { number: number; active: boolean }) => (
  <Box
    sx={{
      width: 26,
      height: 26,
      borderRadius: '50%',
      bgcolor: active ? '#008FFB' : 'action.disabledBackground',
      color: active ? '#fff' : 'text.disabled',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontWeight: 700,
      fontSize: '0.8rem',
      flexShrink: 0,
      transition: 'all 0.2s'
    }}
  >
    {number}
  </Box>
)

// ─── Dynamic field renderer ───────────────────────────────────────────────────

interface DynamicFieldProps {
  paramKey: string
  value: string
  onChange: (key: string, value: string) => void
  departments: Department[]
  sites: Array<{ id: string; name: string }>
  fieldLabels: {
    startDate: string
    endDate: string
    departmentId: string
    locationId: string
    allDepartments: string
    allLocations: string
  }
}

const DynamicField = ({ paramKey, value, onChange, departments, sites, fieldLabels }: DynamicFieldProps) => {
  const key = paramKey.toLowerCase()

  if (key === 'startdate') {
    return (
      <TextField
        fullWidth
        label={fieldLabels.startDate}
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
        label={fieldLabels.endDate}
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
        label={fieldLabels.departmentId}
        value={value}
        onChange={e => onChange(paramKey, e.target.value)}
        size='small'
      >
        <MenuItem value=''>{fieldLabels.allDepartments}</MenuItem>
        {departments.map(d => (
          <MenuItem key={d.id} value={d.id}>
            {d.name}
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
        label={fieldLabels.locationId}
        value={value}
        onChange={e => onChange(paramKey, e.target.value)}
        size='small'
      >
        <MenuItem value=''>{fieldLabels.allLocations}</MenuItem>
        {sites.map(s => (
          <MenuItem key={s.id} value={s.id}>
            {s.name}
          </MenuItem>
        ))}
      </TextField>
    )
  }

  // Generic text field for unknown parameters
  const label = paramKey.replace(/([A-Z])/g, ' $1').trim()
  return (
    <TextField fullWidth label={label} value={value} onChange={e => onChange(paramKey, e.target.value)} size='small' />
  )
}

// ─── Derive active parameter keys ─────────────────────────────────────────────
// Priority: template.requiredParameters > report.parameterSchema keys > []

function resolveParamKeys(template: ReportTemplate | null, report: ReportDefinition | null): string[] {
  if (template?.requiredParameters?.length) return template.requiredParameters
  if (report?.parameterSchema) return Object.keys(report.parameterSchema)
  return []
}

// ─── Main component ───────────────────────────────────────────────────────────

const ReportGeneratorView = ({ ssrTemplates = [] }: Props) => {
  const t = useReportsTranslations()

  // Step state: 1 = category, 2 = report + params + generate
  const [step, setStep] = useState<1 | 2>(1)
  const [selectedCategory, setSelectedCategory] = useState<ReportCategory | null>(null)
  const [selectedReport, setSelectedReport] = useState<ReportDefinition | null>(null)
  const [selectedTemplate, setSelectedTemplate] = useState<ReportTemplate | null>(null)

  const [allTemplates, setAllTemplates] = useState<ReportTemplate[]>(ssrTemplates)
  const [format, setFormat] = useState<number>(0)
  const [title, setTitle] = useState('')
  const [parameters, setParameters] = useState<Record<string, string>>({})
  const [generating, setGenerating] = useState(false)
  const [departments, setDepartments] = useState<Department[]>([])
  const [sites, setSites] = useState<Array<{ id: string; name: string }>>([])
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const fieldLabels = {
    startDate: t?.generator?.fields?.startDate ?? 'Start Date',
    endDate: t?.generator?.fields?.endDate ?? 'End Date',
    departmentId: t?.generator?.fields?.departmentId ?? 'Department',
    locationId: t?.generator?.fields?.locationId ?? 'Location',
    allDepartments: t?.common?.allDepartments ?? 'All Departments',
    allLocations: 'All Locations'
  }

  // CSR fallback for templates if SSR failed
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

  // Fetch lookup data for dynamic fields
  useEffect(() => {
    getDepartmentsCached()
      .then(setDepartments)
      .catch(() => {})
    axiosInstance
      .get(ENDPOINT_PATHS.sites, { params: { Page: 1, PageSize: 500 } })
      .then(r => setSites(r.data?.items ?? []))
      .catch(() => {})
  }, [])

  // Templates filtered by selected report's apiType
  const filteredTemplates =
    selectedReport?.apiType !== undefined
      ? allTemplates.filter(tmpl => tmpl.type === selectedReport.apiType)
      : allTemplates

  // Active parameter keys — from template if selected, else from taxonomy schema
  const activeParamKeys = resolveParamKeys(selectedTemplate, selectedReport)

  const handleCategorySelect = (cat: ReportCategory) => {
    setSelectedCategory(cat)
    setSelectedReport(null)
    setSelectedTemplate(null)
    setParameters({})
    setTitle('')
    setStep(2)
  }

  const handleReportSelect = (report: ReportDefinition) => {
    setSelectedReport(report)
    setSelectedTemplate(null)
    setTitle('')

    // Seed parameters from taxonomy schema or empty
    const paramKeys = report.parameterSchema ? Object.keys(report.parameterSchema) : []
    const initial: Record<string, string> = {}
    paramKeys.forEach(p => {
      initial[p] = ''
    })
    setParameters(initial)

    // Auto-select template if exactly one matches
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

  const handleGenerate = async () => {
    if (!selectedReport) return

    // If templates exist for this report, one must be selected
    if (filteredTemplates.length > 0 && !selectedTemplate) {
      setSnackbar({
        open: true,
        message: t?.generator?.snackbar?.templateRequired ?? 'Please select a template before generating',
        severity: 'error'
      })
      return
    }

    // Validate template ↔ taxonomy consistency only when a template is selected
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

      // Pass base name without extension — engine appends the correct one from Content-Type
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

      setSnackbar({
        open: true,
        message: t?.generator?.snackbar?.success ?? 'Report generated and downloaded',
        severity: 'success'
      })
    } catch (err) {
      const msg = decodeArrayBufferError(err)
      setSnackbar({
        open: true,
        message: msg.startsWith('[ReportExecutionEngine]')
          ? (t?.generator?.snackbar?.unsupported ?? 'This report type is not yet supported')
          : msg,
        severity: 'error'
      })
    } finally {
      setGenerating(false)
    }
  }

  // ─── Render ─────────────────────────────────────────────────────────────────

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }} suppressHydrationWarning>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: '12px',
            bgcolor: '#008FFB15',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <i className='ri-add-circle-line' style={{ fontSize: 20, color: '#008FFB' }} />
        </Box>
        <Box>
          <Typography variant='h5' fontWeight={700}>
            {t?.generator?.title ?? 'Generate Report'}
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            {t?.generator?.subtitle ?? 'Select a category, then configure and generate'}
          </Typography>
        </Box>
      </Box>

      {/* Step breadcrumb */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
        {[
          { n: 1, label: t?.generator?.step1 ?? 'Category' },
          { n: 2, label: t?.generator?.step2 ?? 'Report & Generate' }
        ].map((s, idx) => (
          <Box key={s.n} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {idx > 0 && (
              <i className='ri-arrow-right-s-line' style={{ fontSize: 16, color: step > 1 ? '#008FFB' : '#ccc' }} />
            )}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.75,
                cursor: s.n === 1 && step === 2 ? 'pointer' : 'default',
                opacity: step >= s.n ? 1 : 0.4
              }}
              onClick={() => {
                if (s.n === 1) {
                  setStep(1)
                  setSelectedCategory(null)
                  setSelectedReport(null)
                  setSelectedTemplate(null)
                  setParameters({})
                }
              }}
            >
              <StepBadge number={s.n} active={step >= s.n} />
              <Typography
                variant='body2'
                fontWeight={step === s.n ? 700 : 400}
                color={step >= s.n ? 'text.primary' : 'text.disabled'}
              >
                {s.label}
              </Typography>
            </Box>
          </Box>
        ))}

        {/* Breadcrumb chips */}
        {selectedCategory && (
          <Chip
            label={selectedCategory.name}
            size='small'
            sx={{ ml: 1, bgcolor: `${selectedCategory.color}15`, color: selectedCategory.color, fontWeight: 600 }}
            onDelete={() => {
              setStep(1)
              setSelectedCategory(null)
              setSelectedReport(null)
              setSelectedTemplate(null)
              setParameters({})
            }}
          />
        )}
        {selectedReport && (
          <Chip
            label={selectedReport.name}
            size='small'
            variant='outlined'
            sx={{ fontWeight: 600 }}
            onDelete={() => {
              setSelectedReport(null)
              setSelectedTemplate(null)
              setParameters({})
            }}
          />
        )}
      </Box>

      {/* ── STEP 1: Category Selection ── */}
      {step === 1 && (
        <Grid container spacing={2}>
          {REPORT_TAXONOMY.map(cat => (
            <Grid key={cat.key} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
              <Card
                elevation={0}
                onClick={() => handleCategorySelect(cat)}
                sx={{
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: '14px',
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                  '&:hover': {
                    borderColor: cat.color,
                    boxShadow: `0 4px 16px ${cat.color}25`,
                    transform: 'translateY(-2px)'
                  }
                }}
              >
                <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
                    <Box
                      sx={{
                        width: 44,
                        height: 44,
                        borderRadius: '12px',
                        bgcolor: `${cat.color}15`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0
                      }}
                    >
                      <i className={cat.icon} style={{ fontSize: 22, color: cat.color }} />
                    </Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant='body2' fontWeight={700} noWrap>
                        {cat.name}
                      </Typography>
                      <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mb: 0.5 }}>
                        {cat.nameAr}
                      </Typography>
                      <Chip
                        label={`${cat.reports.length} ${cat.reports.length === 1 ? 'report' : 'reports'}`}
                        size='small'
                        sx={{
                          bgcolor: `${cat.color}15`,
                          color: cat.color,
                          fontWeight: 600,
                          fontSize: '0.65rem',
                          height: 20
                        }}
                      />
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* ── STEP 2: Report list (left) + Parameters & Generate (right) ── */}
      {step === 2 && selectedCategory && (
        <Grid container spacing={3}>
          {/* Left: Report list */}
          <Grid size={{ xs: 12, md: 4 }}>
            <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px' }}>
              <CardHeader
                title={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box
                      sx={{
                        width: 34,
                        height: 34,
                        borderRadius: '10px',
                        bgcolor: `${selectedCategory.color}15`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <i className={selectedCategory.icon} style={{ fontSize: 17, color: selectedCategory.color }} />
                    </Box>
                    <Box>
                      <Typography variant='body1' fontWeight={700}>
                        {selectedCategory.name}
                      </Typography>
                      <Typography variant='caption' color='text.secondary'>
                        {selectedCategory.nameAr}
                      </Typography>
                    </Box>
                  </Box>
                }
              />
              <CardContent sx={{ pt: 0 }}>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {selectedCategory.reports.map(report => {
                    const isSelected = selectedReport?.code === report.code
                    return (
                      <Box
                        key={report.code}
                        onClick={() => handleReportSelect(report)}
                        sx={{
                          p: 1.5,
                          borderRadius: '10px',
                          border: '1px solid',
                          borderColor: isSelected ? selectedCategory.color : 'divider',
                          bgcolor: isSelected ? `${selectedCategory.color}08` : 'transparent',
                          cursor: 'pointer',
                          transition: 'all 0.15s',
                          '&:hover': { borderColor: selectedCategory.color, bgcolor: `${selectedCategory.color}06` }
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Chip
                            label={report.code}
                            size='small'
                            sx={{
                              bgcolor: `${selectedCategory.color}15`,
                              color: selectedCategory.color,
                              fontWeight: 700,
                              fontSize: '0.6rem',
                              height: 20,
                              flexShrink: 0
                            }}
                          />
                          <Box>
                            <Typography variant='body2' fontWeight={600}>
                              {report.name}
                            </Typography>
                            <Typography variant='caption' color='text.secondary'>
                              {report.nameAr}
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                    )
                  })}
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Right: Parameters + Generate */}
          <Grid size={{ xs: 12, md: 8 }}>
            {!selectedReport ? (
              /* Placeholder — no report selected yet */
              <Card
                elevation={0}
                sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px', height: '100%' }}
              >
                <CardContent
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: '100%',
                    py: 10
                  }}
                >
                  <i className='ri-arrow-left-line' style={{ fontSize: 40, opacity: 0.15 }} />
                  <Typography variant='body2' color='text.disabled' sx={{ mt: 1 }}>
                    {t?.generator?.selectReportHint ?? 'Select a report type from the list'}
                  </Typography>
                </CardContent>
              </Card>
            ) : (
              <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px' }}>
                <CardHeader
                  title={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box
                        sx={{
                          width: 34,
                          height: 34,
                          borderRadius: '10px',
                          bgcolor: `${selectedCategory.color}15`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                      >
                        <i className={selectedCategory.icon} style={{ fontSize: 17, color: selectedCategory.color }} />
                      </Box>
                      <Box>
                        <Typography variant='body1' fontWeight={700}>
                          {selectedReport.name}
                        </Typography>
                        <Typography variant='caption' color='text.secondary'>
                          {selectedTemplate ? selectedTemplate.name : selectedReport.nameAr}
                        </Typography>
                      </Box>
                      {selectedTemplate && (
                        <Chip
                          label={selectedTemplate.name}
                          size='small'
                          sx={{ ml: 'auto', bgcolor: '#008FFB15', color: '#008FFB', fontWeight: 600 }}
                          icon={<i className='ri-file-list-3-line' style={{ fontSize: 13, color: '#008FFB' }} />}
                        />
                      )}
                    </Box>
                  }
                />
                <CardContent sx={{ pt: 0 }}>
                  <Grid container spacing={2}>
                    {/* ── Template selector (required when templates exist) ── */}
                    {filteredTemplates.length > 0 && (
                      <Grid size={{ xs: 12 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1 }}>
                          <Typography variant='body2' fontWeight={600}>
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
                              sx={{ fontSize: '0.6rem', height: 18, ml: 0.5 }}
                            />
                          )}
                        </Box>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                          {filteredTemplates.map(tmpl => (
                            <Box
                              key={tmpl.id}
                              onClick={() =>
                                handleTemplateSelect(
                                  selectedTemplate?.id === tmpl.id ? (null as unknown as ReportTemplate) : tmpl
                                )
                              }
                              sx={{
                                p: 1.5,
                                borderRadius: '10px',
                                border: '1px solid',
                                borderColor: selectedTemplate?.id === tmpl.id ? '#008FFB' : 'divider',
                                bgcolor: selectedTemplate?.id === tmpl.id ? '#008FFB08' : 'transparent',
                                cursor: 'pointer',
                                transition: 'all 0.15s',
                                '&:hover': { borderColor: '#008FFB', bgcolor: '#008FFB05' }
                              }}
                            >
                              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <Box>
                                  <Typography variant='body2' fontWeight={600}>
                                    {tmpl.name}
                                  </Typography>
                                  {tmpl.nameAr && (
                                    <Typography variant='caption' color='text.secondary' sx={{ display: 'block' }}>
                                      {tmpl.nameAr}
                                    </Typography>
                                  )}
                                </Box>
                                {selectedTemplate?.id === tmpl.id && (
                                  <i className='ri-checkbox-circle-fill' style={{ fontSize: 18, color: '#008FFB' }} />
                                )}
                              </Box>
                              {tmpl.requiredParameters?.length > 0 && (
                                <Box sx={{ mt: 0.5, display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                                  {tmpl.requiredParameters.map(p => (
                                    <Chip
                                      key={p}
                                      label={p}
                                      size='small'
                                      variant='outlined'
                                      sx={{ fontSize: '0.6rem', height: 18 }}
                                    />
                                  ))}
                                </Box>
                              )}
                            </Box>
                          ))}
                        </Box>
                        <Divider sx={{ my: 2 }} />
                      </Grid>
                    )}

                    {/* ── Report title ── */}
                    <Grid size={{ xs: 12 }}>
                      <TextField
                        fullWidth
                        label={t?.generator?.reportTitle ?? 'Report Title (optional)'}
                        value={title}
                        onChange={e => setTitle(e.target.value)}
                        size='small'
                        placeholder={selectedTemplate?.name ?? selectedReport.name}
                      />
                    </Grid>

                    {/* ── Format selector ── */}
                    <Grid size={{ xs: 12 }}>
                      <Typography variant='body2' fontWeight={600} sx={{ mb: 1 }}>
                        {t?.generator?.outputFormat ?? 'Output Format'}
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        {FORMAT_OPTIONS.map(f => (
                          <Box
                            key={f.value}
                            onClick={() => setFormat(f.value)}
                            sx={{
                              flex: 1,
                              p: 1.5,
                              borderRadius: '10px',
                              border: '2px solid',
                              borderColor: format === f.value ? f.color : 'divider',
                              bgcolor: format === f.value ? `${f.color}10` : 'transparent',
                              cursor: 'pointer',
                              textAlign: 'center',
                              transition: 'all 0.15s',
                              '&:hover': { borderColor: f.color }
                            }}
                          >
                            <i className={f.icon} style={{ fontSize: 22, color: f.color }} />
                            <Typography
                              variant='caption'
                              fontWeight={700}
                              sx={{ display: 'block', color: format === f.value ? f.color : 'text.secondary' }}
                            >
                              {f.label}
                            </Typography>
                          </Box>
                        ))}
                      </Box>
                    </Grid>

                    {/* ── Dynamic parameter fields ── */}
                    {activeParamKeys.map(param => (
                      <Grid key={param} size={{ xs: 12, sm: 6 }}>
                        <DynamicField
                          paramKey={param}
                          value={parameters[param] ?? ''}
                          onChange={handleParamChange}
                          departments={departments}
                          sites={sites}
                          fieldLabels={fieldLabels}
                        />
                      </Grid>
                    ))}

                    {/* ── Generate button ── */}
                    <Grid size={{ xs: 12 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'flex-end', pt: 1 }}>
                        <Button
                          variant='contained'
                          onClick={handleGenerate}
                          disabled={generating}
                          startIcon={
                            generating ? (
                              <CircularProgress size={16} color='inherit' />
                            ) : (
                              <i className='ri-download-cloud-line' />
                            )
                          }
                          sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '10px', px: 3 }}
                        >
                          {generating
                            ? (t?.common?.generating ?? 'Generating…')
                            : (t?.generator?.generateButton ?? 'Generate & Download')}
                        </Button>
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            )}
          </Grid>
        </Grid>
      )}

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
