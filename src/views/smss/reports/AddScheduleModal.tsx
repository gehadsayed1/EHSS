'use client'

/**
 * Add / Edit Schedule Modal.
 *
 * Conditional validation:
 *   Daily     → sendTime only
 *   Weekly    → dayOfWeek + sendTime
 *   Monthly   → dayOfMonth + sendTime
 *
 * CRITICAL: sendTime is stored as "HH:mm:ss" in the API.
 * UI shows "HH:mm" — conversion happens on save via toApiTime().
 *
 * Report type is a dropdown sourced from active templates (not a raw number).
 * Department is an optional dropdown sourced from the departments lookup.
 */

import { useEffect, useState } from 'react'

import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import Grid from '@mui/material/Grid'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Alert from '@mui/material/Alert'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'

import { createScheduleAction, updateScheduleAction } from '@/server/actions/reportActions'
import { toApiTime, toUiTime } from '@/services/reportService'
import { getDepartmentsCached } from '@/services/sharedCacheUtils'
import type { ReportSchedule } from '@/types/reports'
import { ReportPeriod, ReportFormat } from '@/types/reports'
import type { Department } from '@/server/queries/lookupQueries'
import { useReportsTranslations } from '@/hooks/useReportsTranslations'
import { REPORT_TAXONOMY } from '@/configs/reportTaxonomy'
import type { ReportCategoryKey } from '@/configs/reportTaxonomy'
import { safeValidateScheduleReportCode } from '@/utils/reportValidation'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

interface Props {
  open: boolean
  schedule: ReportSchedule | null
  onClose: () => void
  onSuccess: () => void
}

const PERIOD_OPTIONS = [
  { value: ReportPeriod.Once, label: 'Once' },
  { value: ReportPeriod.Daily, label: 'Daily' },
  { value: ReportPeriod.Weekly, label: 'Weekly' },
  { value: ReportPeriod.Monthly, label: 'Monthly' },
  { value: ReportPeriod.Quarterly, label: 'Quarterly' },
  { value: ReportPeriod.Yearly, label: 'Yearly' }
]

const FORMAT_OPTIONS = [
  { value: ReportFormat.PDF, label: 'PDF' },
  { value: ReportFormat.Excel, label: 'Excel' },
  { value: ReportFormat.CSV, label: 'CSV' }
]

const DAY_OF_WEEK_OPTIONS = [
  { value: 0, label: 'Sunday' },
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' }
]

const AddScheduleModal = ({ open, schedule, onClose, onSuccess }: Props) => {
  const isEdit = !!schedule
  const t = useReportsTranslations()

  // Form fields
  const [name, setName] = useState('')
  const [nameAr, setNameAr] = useState('')
  const [categoryKey, setCategoryKey] = useState<ReportCategoryKey | ''>('')
  const [reportCode, setReportCode] = useState('')
  const [period, setPeriod] = useState<ReportPeriod>(ReportPeriod.Daily)
  const [sendTime, setSendTime] = useState('08:00')
  const [dayOfWeek, setDayOfWeek] = useState<number>(1)
  const [dayOfMonth, setDayOfMonth] = useState<number>(1)
  const [format, setFormat] = useState<ReportFormat>(ReportFormat.PDF)
  const [recipients, setRecipients] = useState('')
  const [departmentId, setDepartmentId] = useState('')

  // UI state
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Lookup data
  const [departments, setDepartments] = useState<Department[]>([])
  const [lookupsLoading, setLookupsLoading] = useState(false)

  // Reports filtered by selected category
  const categoryReports = categoryKey ? (REPORT_TAXONOMY.find(c => c.key === categoryKey)?.reports ?? []) : []

  // Derive the apiType from the selected report (used as schedule `type`)
  const selectedReportDef = categoryReports.find(r => r.code === reportCode)
  const derivedType = selectedReportDef?.apiType ?? 0

  // Fetch departments when modal opens
  useEffect(() => {
    if (!open) return
    setLookupsLoading(true)
    getDepartmentsCached()
      .then(setDepartments)
      .finally(() => setLookupsLoading(false))
  }, [open])

  // Seed form from existing schedule (edit) or reset (create)
  useEffect(() => {
    if (!open) return

    if (schedule) {
      setName(schedule.name)
      setNameAr(schedule.nameAr)
      setPeriod(schedule.period)
      setSendTime(toUiTime(schedule.sendTime))
      setDayOfWeek(schedule.dayOfWeek ?? 1)
      setDayOfMonth(schedule.dayOfMonth ?? 1)
      setFormat(schedule.format)
      setRecipients(schedule.recipients?.join(', ') ?? '')
      setDepartmentId(schedule.departmentId ?? '')

      // Try to reverse-map type → reportCode
      const matchedReport = REPORT_TAXONOMY.flatMap(c => c.reports).find(r => r.apiType === schedule.type)

      if (matchedReport) {
        setCategoryKey(matchedReport.category)
        setReportCode(matchedReport.code)
      } else {
        setCategoryKey('')
        setReportCode('')
      }
    } else {
      setName('')
      setNameAr('')
      setCategoryKey('')
      setReportCode('')
      setPeriod(ReportPeriod.Daily)
      setSendTime('08:00')
      setDayOfWeek(1)
      setDayOfMonth(1)
      setFormat(ReportFormat.PDF)
      setRecipients('')
      setDepartmentId('')
    }

    setError(null)
  }, [open, schedule])

  // Reset reportCode when category changes
  const handleCategoryChange = (key: ReportCategoryKey | '') => {
    setCategoryKey(key)
    setReportCode('')
  }

  const handleSave = async () => {
    if (!name.trim()) {
      setError(t?.schedules?.validation?.nameRequired ?? 'Name is required')
      
return
    }

    if (!categoryKey) {
      setError(t?.schedules?.validation?.categoryRequired ?? 'Category is required')
      
return
    }

    if (!reportCode) {
      setError(t?.schedules?.validation?.reportCodeRequired ?? 'Report type is required')
      
return
    }

    // Validate reportCode exists in taxonomy
    const codeError = safeValidateScheduleReportCode(reportCode)

    if (codeError) {
      setError(codeError)
      
return
    }

    if (!sendTime) {
      setError(t?.schedules?.validation?.timeRequired ?? 'Send time is required')
      
return
    }

    if (period === ReportPeriod.Weekly && dayOfWeek === undefined) {
      setError(t?.schedules?.validation?.dayOfWeekRequired ?? 'Day of week is required for weekly schedules')
      
return
    }

    if (period === ReportPeriod.Monthly && !dayOfMonth) {
      setError(t?.schedules?.validation?.dayOfMonthRequired ?? 'Day of month is required for monthly schedules')
      
return
    }

    setSaving(true)
    setError(null)

    const recipientList = recipients
      .split(',')
      .map(r => r.trim())
      .filter(Boolean)

    const payload = {
      type: derivedType,
      name,
      nameAr,
      period,
      sendTime: toApiTime(sendTime),
      dayOfWeek: period === ReportPeriod.Weekly ? dayOfWeek : null,
      dayOfMonth: period === ReportPeriod.Monthly ? dayOfMonth : null,
      recipients: recipientList,
      departmentId: departmentId || null,
      format
    }

    const result = isEdit
      ? await updateScheduleAction(schedule!.id, { ...payload, id: schedule!.id })
      : await createScheduleAction(payload)

    if (result.success) {
      onSuccess()
    } else {
      setError(result.error ?? t?.common?.saveFailed ?? 'Failed to save schedule')
    }

    setSaving(false)
  }

  const selectedCategory = REPORT_TAXONOMY.find(c => c.key === categoryKey)

  return (
    <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth PaperProps={{ sx: { borderRadius: '14px' } }}>
      <DialogTitle sx={{ fontWeight: 700 }}>
        {isEdit ? (t?.schedules?.form?.editTitle ?? 'Edit Schedule') : (t?.schedules?.form?.addTitle ?? 'New Schedule')}
      </DialogTitle>
      <DialogContent dividers>
        <Grid container spacing={2} sx={{ pt: 1 }}>
          {error && (
            <Grid size={{ xs: 12 }}>
              <Alert severity='error'>{error}</Alert>
            </Grid>
          )}

          {/* Name */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              label={t?.schedules?.form?.nameEn ?? 'Name (EN)'}
              value={name}
              onChange={e => setName(e.target.value)}
              size='small'
              required
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              label={t?.schedules?.form?.nameAr ?? 'Name (AR)'}
              value={nameAr}
              onChange={e => setNameAr(e.target.value)}
              size='small'
              inputProps={{ dir: 'rtl' }}
            />
          </Grid>

          {/* Category */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              select
              label={t?.schedules?.form?.category ?? 'Category'}
              value={categoryKey}
              onChange={e => handleCategoryChange(e.target.value as ReportCategoryKey | '')}
              size='small'
              required
            >
              <MenuItem value=''>
                <em>{t?.schedules?.form?.selectCategory ?? 'Select category…'}</em>
              </MenuItem>
              {REPORT_TAXONOMY.map(cat => (
                <MenuItem key={cat.key} value={cat.key}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <i className={cat.icon} style={{ fontSize: 16, color: cat.color }} />
                    {cat.name}
                  </Box>
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          {/* Report Code */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              select
              label={t?.schedules?.form?.reportType ?? 'Report Type'}
              value={reportCode}
              onChange={e => setReportCode(e.target.value)}
              size='small'
              required
              disabled={!categoryKey}
            >
              <MenuItem value=''>
                <em>{t?.schedules?.form?.selectReport ?? 'Select report…'}</em>
              </MenuItem>
              {categoryReports.map(r => (
                <MenuItem key={r.code} value={r.code}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip
                      label={r.code}
                      size='small'
                      sx={{
                        bgcolor: selectedCategory ? `${selectedCategory.color}15` : undefined,
                        color: selectedCategory?.color,
                        fontWeight: 700,
                        fontSize: '0.6rem',
                        height: 18
                      }}
                    />
                    {r.name}
                  </Box>
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          {/* Format */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              select
              label={t?.schedules?.form?.format ?? 'Format'}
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

          {/* Period */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              select
              label={t?.schedules?.form?.period ?? 'Period'}
              value={period}
              onChange={e => setPeriod(Number(e.target.value))}
              size='small'
            >
              {PERIOD_OPTIONS.map(p => (
                <MenuItem key={p.value} value={p.value}>
                  {p.label}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          {/* Send Time */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              label={t?.schedules?.form?.sendTime ?? 'Send Time'}
              type='time'
              value={sendTime}
              onChange={e => setSendTime(e.target.value)}
              InputLabelProps={{ shrink: true }}
              size='small'
              required
            />
          </Grid>

          {/* Conditional: Weekly → day of week */}
          {period === ReportPeriod.Weekly && (
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                select
                label={t?.schedules?.form?.dayOfWeek ?? 'Day of Week'}
                value={dayOfWeek}
                onChange={e => setDayOfWeek(Number(e.target.value))}
                size='small'
              >
                {DAY_OF_WEEK_OPTIONS.map(d => (
                  <MenuItem key={d.value} value={d.value}>
                    {d.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          )}

          {/* Conditional: Monthly → day of month */}
          {period === ReportPeriod.Monthly && (
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                fullWidth
                label={t?.schedules?.form?.dayOfMonth ?? 'Day of Month'}
                type='number'
                value={dayOfMonth}
                onChange={e => setDayOfMonth(Math.min(28, Math.max(1, Number(e.target.value))))}
                inputProps={{ min: 1, max: 28 }}
                size='small'
                helperText={t?.schedules?.form?.dayOfMonthHint ?? '1–28'}
              />
            </Grid>
          )}

          {/* Department (optional) */}
          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              select
              label={t?.schedules?.form?.department ?? 'Department (optional)'}
              value={departmentId}
              onChange={e => setDepartmentId(e.target.value)}
              size='small'
              disabled={lookupsLoading}
            >
              <MenuItem value=''>{t?.common?.allDepartments ?? 'All Departments'}</MenuItem>
              {departments.map(d => (
                <MenuItem key={d.id} value={d.id}>
                  {d.name}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          {/* Recipients */}
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              label={t?.schedules?.form?.recipients ?? 'Recipients (comma-separated emails)'}
              value={recipients}
              onChange={e => setRecipients(e.target.value)}
              size='small'
              placeholder={t?.schedules?.form?.recipientsPlaceholder ?? 'user@example.com, manager@example.com'}
            />
          </Grid>

          {/* Schedule summary */}
          <Grid size={{ xs: 12 }}>
            <Box sx={{ p: 1.5, bgcolor: 'action.hover', borderRadius: 2 }}>
              <Typography variant='caption' color='text.secondary'>
                {t?.schedules?.form?.summary ?? 'Summary'}: {PERIOD_OPTIONS.find(p => p.value === period)?.label}
                {period === ReportPeriod.Weekly && ` on ${DAY_OF_WEEK_OPTIONS.find(d => d.value === dayOfWeek)?.label}`}
                {period === ReportPeriod.Monthly && ` on day ${dayOfMonth}`}
                {sendTime && ` at ${sendTime}`}
                {departmentId &&
                  departments.length > 0 &&
                  ` · ${departments.find(d => d.id === departmentId)?.name ?? ''}`}
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} sx={{ textTransform: 'none', borderRadius: '6px' }}>
          {t?.common?.cancel ?? 'Cancel'}
        </Button>
        <PermissionGate permission={PERMISSIONS.REPORTS.SCHEDULE}>
          <Button
            variant='contained'
            onClick={handleSave}
            disabled={saving}
            startIcon={saving ? <CircularProgress size={16} color='inherit' /> : undefined}
            sx={{ textTransform: 'none', fontWeight: 600, borderRadius: '6px' }}
          >
            {saving
              ? (t?.common?.saving ?? 'Saving…')
              : isEdit
                ? (t?.common?.update ?? 'Update')
                : (t?.common?.create ?? 'Create')}
          </Button>
        </PermissionGate>
      </DialogActions>
    </Dialog>
  )
}

export default AddScheduleModal
