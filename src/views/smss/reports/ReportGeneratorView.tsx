'use client'

/**
 * Report Generator — Dynamic Form Engine.
 *
 * Flow:
 *   1. User selects a template (or report type directly)
 *   2. Dynamic form renders based on template.requiredParameters[]
 *   3. Submit → POST /Reports/generate → blob download
 *
 * Parameter → UI field mapping:
 *   StartDate / startDate   → DatePicker (text input type=date)
 *   EndDate / endDate       → DatePicker
 *   DepartmentId            → Department dropdown (CSR fetched)
 *   LocationId              → Location dropdown (CSR fetched)
 *   Format                  → Format select
 *   anything else           → TextField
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
import { generateReport, triggerBlobDownload } from '@/services/reportService'
import { getDepartmentsCached } from '@/services/sharedCacheUtils'
import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import type { ReportTemplate, ReportFormat } from '@/types/reports'
import type { Department } from '@/server/queries/lookupQueries'
import { useReportsTranslations } from '@/hooks/useReportsTranslations'

interface Props {
  ssrTemplates?: ReportTemplate[]
}

const FORMAT_OPTIONS = [
  { value: 0, label: 'PDF' },
  { value: 1, label: 'Excel' },
  { value: 2, label: 'CSV' }
]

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
        InputLabelProps={{ shrink: true }}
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
        InputLabelProps={{ shrink: true }}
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

// ─── Main component ───────────────────────────────────────────────────────────

const ReportGeneratorView = ({ ssrTemplates = [] }: Props) => {
  const t = useReportsTranslations()
  const [templates, setTemplates] = useState<ReportTemplate[]>(ssrTemplates)
  const [selectedTemplate, setSelectedTemplate] = useState<ReportTemplate | null>(null)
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
        .then(r => setTemplates(r.data?.items ?? []))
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

  const handleTemplateSelect = (template: ReportTemplate) => {
    setSelectedTemplate(template)
    // Reset parameters to empty strings for each required param
    const initial: Record<string, string> = {}
    template.requiredParameters?.forEach(p => {
      initial[p] = ''
    })
    setParameters(initial)
    setTitle('')
  }

  const handleParamChange = (key: string, value: string) => {
    setParameters(prev => ({ ...prev, [key]: value }))
  }

  const handleGenerate = async () => {
    if (!selectedTemplate) return
    setGenerating(true)
    try {
      // Build the DTO — map string params to typed fields where known
      const params: Record<string, unknown> = {}
      Object.entries(parameters).forEach(([k, v]) => {
        if (v !== '') params[k] = v
      })

      const blob = await generateReport({
        type: selectedTemplate.type,
        title: title || undefined,
        startDate: parameters['StartDate'] || parameters['startDate'] || new Date().toISOString().split('T')[0],
        endDate: parameters['EndDate'] || parameters['endDate'] || new Date().toISOString().split('T')[0],
        departmentId: parameters['DepartmentId'] || parameters['departmentId'] || undefined,
        locationId: parameters['LocationId'] || parameters['locationId'] || undefined,
        format: format as ReportFormat,
        parameters: params
      })

      const ext = FORMAT_OPTIONS.find(f => f.value === format)?.label.toLowerCase() ?? 'file'
      triggerBlobDownload(blob, `${title || selectedTemplate.name || 'report'}.${ext}`)
      setSnackbar({
        open: true,
        message: t?.generator?.snackbar?.success ?? 'Report generated and downloaded',
        severity: 'success'
      })
    } catch {
      setSnackbar({
        open: true,
        message: t?.generator?.snackbar?.failed ?? 'Failed to generate report. Please try again.',
        severity: 'error'
      })
    } finally {
      setGenerating(false)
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
            bgcolor: '#008FFB15',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <i className='ri-add-circle-line' style={{ fontSize: 18, color: '#008FFB' }} />
        </Box>
        <Box>
          <Typography variant='h5' fontWeight={700}>
            {t?.generator?.title ?? 'Generate Report'}
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            {t?.generator?.subtitle ?? 'Select a template and fill in the parameters'}
          </Typography>
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* Step 1 — Template Selection */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card
            elevation={0}
            sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px', height: '100%' }}
          >
            <CardHeader
              title={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Chip
                    label='1'
                    size='small'
                    sx={{ bgcolor: '#008FFB', color: '#fff', fontWeight: 700, width: 24, height: 24 }}
                  />
                  <Typography fontWeight={700}>{t?.generator?.step1 ?? 'Select Template'}</Typography>
                </Box>
              }
            />
            <CardContent sx={{ pt: 0 }}>
              {templates.length === 0 ? (
                <Typography variant='body2' color='text.disabled'>
                  {t?.generator?.noTemplates ?? 'No active templates available'}
                </Typography>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {templates.map(tmpl => (
                    <Box
                      key={tmpl.id}
                      onClick={() => handleTemplateSelect(tmpl)}
                      sx={{
                        p: 2,
                        borderRadius: 2,
                        border: '1px solid',
                        borderColor: selectedTemplate?.id === tmpl.id ? '#008FFB' : 'divider',
                        bgcolor: selectedTemplate?.id === tmpl.id ? '#008FFB08' : 'transparent',
                        cursor: 'pointer',
                        transition: 'all 0.15s',
                        '&:hover': { borderColor: '#008FFB', bgcolor: '#008FFB05' }
                      }}
                    >
                      <Typography variant='body2' fontWeight={600}>
                        {tmpl.name}
                      </Typography>
                      {tmpl.description && (
                        <Typography variant='caption' color='text.secondary'>
                          {tmpl.description}
                        </Typography>
                      )}
                      <Box sx={{ mt: 0.5, display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                        {tmpl.requiredParameters?.map(p => (
                          <Chip
                            key={p}
                            label={p}
                            size='small'
                            variant='outlined'
                            sx={{ fontSize: '0.65rem', height: 18 }}
                          />
                        ))}
                      </Box>
                    </Box>
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Step 2 — Parameters */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px' }}>
            <CardHeader
              title={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Chip
                    label='2'
                    size='small'
                    sx={{
                      bgcolor: selectedTemplate ? '#008FFB' : '#ccc',
                      color: '#fff',
                      fontWeight: 700,
                      width: 24,
                      height: 24
                    }}
                  />
                  <Typography fontWeight={700}>{t?.generator?.step2 ?? 'Configure Parameters'}</Typography>
                </Box>
              }
            />
            <CardContent sx={{ pt: 0 }}>
              {!selectedTemplate ? (
                <Box sx={{ textAlign: 'center', py: 6 }}>
                  <i className='ri-arrow-left-line' style={{ fontSize: 32, opacity: 0.2 }} />
                  <Typography variant='body2' color='text.disabled' sx={{ mt: 1 }}>
                    {t?.generator?.selectTemplateHint ?? 'Select a template to configure parameters'}
                  </Typography>
                </Box>
              ) : (
                <Grid container spacing={2}>
                  {/* Report title */}
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      fullWidth
                      label={t?.generator?.reportTitle ?? 'Report Title (optional)'}
                      value={title}
                      onChange={e => setTitle(e.target.value)}
                      size='small'
                      placeholder={selectedTemplate.name}
                    />
                  </Grid>

                  {/* Format selector */}
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      select
                      label={t?.generator?.outputFormat ?? 'Output Format'}
                      value={format}
                      onChange={e => setFormat(Number(e.target.value))}
                      size='small'
                    >
                      {FORMAT_OPTIONS.map(f => (
                        <MenuItem key={f.value} value={f.value}>
                          {f.label}
                        </MenuItem>
                      ))}
                    </TextField>
                  </Grid>

                  {/* Dynamic parameter fields */}
                  {selectedTemplate.requiredParameters?.map(param => (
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

                  {/* Generate button */}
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
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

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
