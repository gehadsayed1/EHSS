'use client'

// @refresh reset
/**
 * AddNioshModal.tsx — compact professional wizard.
 *
 * 3-step wizard: Task Info → Lifting Parameters → Calculate & Results
 * Layout: Left = form (md:7), Right = guidance card (md:5) — always visible.
 * Design goals: no scrolling, compact fields, professional icons, clear hierarchy.
 */

import { useState, useEffect, useRef } from 'react'

import { useParams } from 'next/navigation'

import Modal from '@mui/material/Modal'
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import CircularProgress from '@mui/material/CircularProgress'
import Alert from '@mui/material/Alert'
import Tooltip from '@mui/material/Tooltip'
import InputAdornment from '@mui/material/InputAdornment'
import Autocomplete from '@mui/material/Autocomplete'
import Stepper from '@mui/material/Stepper'
import Step from '@mui/material/Step'
import StepLabel from '@mui/material/StepLabel'
import Chip from '@mui/material/Chip'
import { useTheme } from '@mui/material/styles'

import { useDictionary } from '@/contexts/DictionaryContext'
import { useNioshForm, type NioshFormData } from './hooks/useNioshForm'
import NioshResultCard from './NioshResultCard'
import { calculateNioshAction, calculateAndSaveNioshAction } from '@/server/actions/nioshActions'
import type { Department } from '@/server/queries/lookupQueries'
import type { User } from '@/services/usersService'
import type { Site } from '@/services/sitesService'

// ─── Inline guidance panel (avoids cross-file import resolution issue) ────────

const GuidancePanel = ({ t }: { t: Record<string, unknown> | undefined }) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const tg = (t as any)?.guidance

  const LI_LEVELS = [
    { color: 'success', label: tg?.liSafe ?? 'LI < 1 — Safe', icon: 'ri-checkbox-circle-fill' },
    { color: 'warning', label: tg?.liModerate ?? 'LI 1–3 — Moderate Risk', icon: 'ri-alert-fill' },
    { color: 'error', label: tg?.liHigh ?? 'LI > 3 — High Risk', icon: 'ri-error-warning-fill' }
  ]

  const tips: string[] = tg?.tips ?? ['Keep load close', 'Bend knees', 'No twisting', 'Smooth motion']

  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: '14px',
        overflow: 'hidden',
        bgcolor: 'background.paper'
      }}
    >
      {/* Header */}
      <Box
        sx={{
          px: 2,
          py: 1.25,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          bgcolor: theme =>
            theme.palette.mode === 'dark' ? 'rgba(var(--mui-palette-primary-mainChannel)/0.12)' : 'primary.lighter',
          borderBottom: '1px solid',
          borderColor: 'divider'
        }}
      >
        <Box
          sx={{
            width: 28,
            height: 28,
            borderRadius: '8px',
            bgcolor: 'primary.main',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}
        >
          <i className='ri-body-scan-line' style={{ fontSize: 14, color: '#fff' }} />
        </Box>
        <Box>
          <Typography variant='subtitle2' fontWeight={700} color='primary.main' sx={{ lineHeight: 1.2 }}>
            {tg?.title ?? 'Lifting Technique Guide'}
          </Typography>
          <Typography variant='caption' color='text.secondary' display='block' sx={{ lineHeight: 1.2 }}>
            {tg?.subtitle ?? 'Proper vs Improper Lifting'}
          </Typography>
        </Box>
      </Box>
      {/* Image */}
      <Box
        sx={{
          flex: 1,
          minHeight: 0,
          bgcolor: theme => (theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.03)' : 'grey.50'),
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          p: 1
        }}
      >
        <Box
          component='img'
          src='/images/NIOSH/Proper%20vs%20improper%20lifting%20techniques.png'
          alt={tg?.imageAlt ?? 'Proper vs Improper Lifting Techniques'}
          sx={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block', maxHeight: 320 }}
        />
      </Box>
      {/* LI Legend */}
      <Box sx={{ px: 2, py: 1.25, borderTop: '1px solid', borderColor: 'divider' }}>
        <Typography
          variant='caption'
          fontWeight={700}
          color='text.secondary'
          sx={{ textTransform: 'uppercase', letterSpacing: 0.7, display: 'block', mb: 0.75, fontSize: '0.68rem' }}
        >
          {tg?.riskLegendTitle ?? 'Lifting Index Guide'}
        </Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          {LI_LEVELS.map(({ color, label, icon }) => (
            <Box
              key={color}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.75,
                px: 1,
                py: 0.4,
                borderRadius: '6px',
                bgcolor: `${color}.lighter`
              }}
            >
              <i className={icon} style={{ fontSize: 12, color: `var(--mui-palette-${color}-main)`, flexShrink: 0 }} />
              <Typography variant='caption' fontWeight={600} color={`${color}.main`} sx={{ fontSize: '0.75rem' }}>
                {label}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>
      {/* Tips */}
      <Box sx={{ px: 2, py: 1, borderTop: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {tips.map((tip, i) => (
            <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 0.4 }}>
              <i
                className='ri-check-line'
                style={{ fontSize: 11, color: 'var(--mui-palette-success-main)', flexShrink: 0 }}
              />
              <Typography variant='caption' color='text.secondary' sx={{ fontSize: '0.7rem' }}>
                {tip}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>
    </Box>
  )
}

// ─── Types ────────────────────────────────────────────────────────────────────

interface AddNioshModalProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  departments?: Department[]
  users?: User[]
  sites?: Site[]
}

// ─── Shared: compact field label with icon ────────────────────────────────────

const FL = ({
  icon,
  label,
  required,
  tooltip
}: {
  icon: string
  label: string
  required?: boolean
  tooltip?: string
}) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.5 }}>
    <i className={icon} style={{ fontSize: 13, color: 'var(--mui-palette-primary-main)', opacity: 0.8 }} />
    <Typography variant='caption' fontWeight={600} color='text.secondary' sx={{ fontSize: '0.77rem' }}>
      {label}
      {required && (
        <Typography component='span' color='error.main' sx={{ ml: 0.25 }}>
          {'*'}
        </Typography>
      )}
    </Typography>
    {tooltip && (
      <Tooltip title={tooltip} arrow placement='top'>
        <Box component='span' sx={{ display: 'inline-flex', cursor: 'help', ml: 0.25 }}>
          <i className='ri-question-line' style={{ fontSize: 12, opacity: 0.4 }} />
        </Box>
      </Tooltip>
    )}
  </Box>
)

// ─── Shared: section divider label ───────────────────────────────────────────

const SL = ({ icon, label }: { icon: string; label: string }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5, mt: 0.5 }}>
    <Box
      sx={{
        width: 24,
        height: 24,
        borderRadius: '6px',
        bgcolor: 'primary.lighter',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0
      }}
    >
      <i className={icon} style={{ fontSize: 12, color: 'var(--mui-palette-primary-main)' }} />
    </Box>
    <Typography
      variant='caption'
      fontWeight={700}
      color='text.primary'
      sx={{ textTransform: 'uppercase', letterSpacing: 0.7, fontSize: '0.72rem' }}
    >
      {label}
    </Typography>
    <Box sx={{ flex: 1, height: '1px', bgcolor: 'divider' }} />
  </Box>
)

// ─── Shared: compact text field sx ───────────────────────────────────────────

const fieldSx = {
  '& .MuiOutlinedInput-root': { borderRadius: '8px' },
  '& .MuiOutlinedInput-input': { fontSize: '0.875rem', py: '7px' }
}

// ─── Step 0: Task Information ─────────────────────────────────────────────────

const StepTaskInfo = ({
  formData,
  errors,
  isLoading,
  departments,
  users,
  sites,
  handleInputChange,
  t
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  formData: any
  errors: any
  isLoading: boolean
  departments: Department[]
  users: User[]
  sites: Site[]
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  handleInputChange: (f: keyof NioshFormData) => (e: any) => void
  t: any
}) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'

  return (
  <Grid container spacing={1.5}>
    {/* Task Name */}
    <Grid size={{ xs: 12 }}>
      <FL icon='ri-task-line' label={t?.form?.fields?.taskName ?? 'Task Name'} required />
      <TextField
        fullWidth
        size='small'
        placeholder={t?.form?.placeholders?.taskName ?? 'e.g. Warehouse box lifting'}
        value={formData.taskName}
        onChange={handleInputChange('taskName')}
        error={!!errors.taskName}
        helperText={errors.taskName}
        disabled={isLoading}
        InputProps={{
          startAdornment: (
            <InputAdornment position='start'>
              <i className='ri-clipboard-line' style={{ fontSize: 14, opacity: 0.4 }} />
            </InputAdornment>
          )
        }}
        sx={fieldSx}
      />
    </Grid>

    {/* Description */}
    <Grid size={{ xs: 12 }}>
      <FL icon='ri-file-text-line' label={t?.form?.fields?.taskDescription ?? 'Description'} />
      <TextField
        fullWidth
        size='small'
        multiline
        rows={1}
        placeholder={t?.form?.placeholders?.taskDescription ?? 'Brief description of the lifting task...'}
        value={formData.taskDescription}
        onChange={handleInputChange('taskDescription')}
        disabled={isLoading}
        sx={fieldSx}
      />
    </Grid>

    {/* Location — Sites dropdown */}
    <Grid size={{ xs: 12, sm: 6 }}>
      <FL icon='ri-map-pin-2-line' label={t?.form?.fields?.locationName ?? 'Location'} />
      <Autocomplete
        size='small'
        options={sites}
        getOptionLabel={s => s.name}
        value={sites.find(s => s.name === formData.locationName) ?? null}
        onChange={(_, val) => handleInputChange('locationName')({ target: { value: val?.name ?? '' } })}
        renderOption={(props, s) => {
          const { key, ...rest } = props

          
return (
            <Box component='li' key={s.id} {...rest}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <i className='ri-map-pin-line' style={{ fontSize: 13, opacity: 0.5 }} />
                <Box>
                  <Typography variant='body2' fontWeight={600}>
                    {s.name}
                  </Typography>
                  {s.nameAr && (
                    <Typography variant='caption' color='text.secondary' dir='rtl' display='block'>
                      {s.nameAr}
                    </Typography>
                  )}
                </Box>
              </Box>
            </Box>
          )
        }}
        renderInput={params => (
          <TextField
            {...params}
            placeholder={t?.form?.placeholders?.locationName ?? 'Select location...'}
            InputProps={{
              ...params.InputProps,
              startAdornment: (
                <>
                  <InputAdornment position='start'>
                    <i className='ri-building-4-line' style={{ fontSize: 14, opacity: 0.4 }} />
                  </InputAdornment>
                  {params.InputProps.startAdornment}
                </>
              )
            }}
            sx={fieldSx}
          />
        )}
        disabled={isLoading}
        clearOnEscape
      />
    </Grid>
    <Grid size={{ xs: 12, sm: 6 }}>
      <FL icon='ri-building-line' label={t?.form?.fields?.department ?? 'Department'} />
      <TextField
        select
        fullWidth
        size='small'
        value={formData.departmentId}
        onChange={handleInputChange('departmentId')}
        disabled={isLoading}
        sx={fieldSx}
      >
        <MenuItem value=''>
          <Typography variant='body2' color='text.disabled'>
            {t?.form?.placeholders?.selectDepartment ?? 'Select department'}
          </Typography>
        </MenuItem>
        {departments.map(d => (
          <MenuItem key={d.id} value={d.id}>
            {isAr && d.nameAr ? d.nameAr : d.name}
          </MenuItem>
        ))}
      </TextField>
    </Grid>

    {/* Employee + Analyst */}
    <Grid size={{ xs: 12, sm: 6 }}>
      <FL icon='ri-user-line' label={t?.form?.fields?.employee ?? 'Employee'} />
      <TextField
        select
        fullWidth
        size='small'
        value={formData.employeeId}
        onChange={handleInputChange('employeeId')}
        disabled={isLoading}
        sx={fieldSx}
      >
        <MenuItem value=''>
          <Typography variant='body2' color='text.disabled'>
            {t?.form?.placeholders?.selectEmployee ?? 'Select employee'}
          </Typography>
        </MenuItem>
        {users.map(u => (
          <MenuItem key={u.id} value={u.id}>
            {isAr && u.fullNameAr ? u.fullNameAr : u.fullName}
          </MenuItem>
        ))}
      </TextField>
    </Grid>
    <Grid size={{ xs: 12, sm: 6 }}>
      <FL icon='ri-user-star-line' label={t?.form?.fields?.analyst ?? 'Analyst'} required />
      <TextField
        select
        fullWidth
        size='small'
        value={formData.analystUserId}
        onChange={handleInputChange('analystUserId')}
        disabled={isLoading}
        error={!!errors.analystUserId}
        helperText={errors.analystUserId}
        sx={fieldSx}
      >
        <MenuItem value=''>
          <Typography variant='body2' color='text.disabled'>
            {t?.form?.placeholders?.selectAnalyst ?? 'Select analyst'}
          </Typography>
        </MenuItem>
        {users.map(u => (
          <MenuItem key={u.id} value={u.id}>
            {isAr && u.fullNameAr ? u.fullNameAr : u.fullName}
          </MenuItem>
        ))}
      </TextField>
    </Grid>

    {/* Notes */}
    <Grid size={{ xs: 12 }}>
      <FL icon='ri-sticky-note-line' label={t?.form?.fields?.notes ?? 'Notes'} />
      <TextField
        fullWidth
        size='small'
        multiline
        rows={1}
        placeholder={t?.form?.placeholders?.notes ?? 'Optional notes...'}
        value={formData.notes}
        onChange={handleInputChange('notes')}
        disabled={isLoading}
        sx={fieldSx}
      />
    </Grid>
  </Grid>
  )
}

// ─── Step 1: Lifting Parameters ───────────────────────────────────────────────
// Each parameter rendered as a compact card with icon badge + short label + unit

const PARAM_META = [
  { key: 'h', icon: 'ri-arrow-left-right-line', color: '#6366f1', tooltipKey: 'h', unitKey: 'dist' },
  { key: 'v', icon: 'ri-arrow-up-down-line', color: '#8b5cf6', tooltipKey: 'v', unitKey: 'dist' },
  { key: 'd', icon: 'ri-route-line', color: '#06b6d4', tooltipKey: 'd', unitKey: 'dist' },
  { key: 'a', icon: 'ri-rotate-lock-line', color: '#f59e0b', tooltipKey: 'a', unitKey: 'deg' },
  { key: 'f', icon: 'ri-repeat-line', color: '#10b981', tooltipKey: 'f', unitKey: 'freq' },
  { key: 'loadWeight', icon: 'ri-scales-3-line', color: '#ef4444', tooltipKey: 'loadWeight', unitKey: 'weight' }
] as const

const StepLiftingParams = ({
  formData,
  errors,
  isLoading,
  handleInputChange,
  t
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  formData: any
  errors: any
  isLoading: boolean
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  handleInputChange: (f: keyof NioshFormData) => (e: any) => void
  t: any
}) => {
  const isMetric = formData.unitSystem === '0'
  const distUnit = isMetric ? 'cm' : 'in'
  const weightUnit = isMetric ? 'kg' : 'lb'

  const unitMap: Record<string, string> = {
    dist: distUnit,
    deg: '°',
    freq: t?.form?.units?.liftsPerMin ?? '/min',
    weight: weightUnit
  }

  const labelMap: Record<string, string> = {
    h: t?.form?.fields?.h ?? 'H — Horizontal',
    v: t?.form?.fields?.v ?? 'V — Vertical',
    d: t?.form?.fields?.d ?? 'D — Travel',
    a: t?.form?.fields?.a ?? 'A — Angle',
    f: t?.form?.fields?.f ?? 'F — Frequency',
    loadWeight: t?.form?.fields?.loadWeight ?? 'Load Weight'
  }

  return (
    <Grid container spacing={1.5}>
      {/* Unit system toggle */}
      <Grid size={{ xs: 12 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
          <FL icon='ri-ruler-2-line' label={t?.form?.fields?.unitSystem ?? 'Unit System'} />
          <Box sx={{ display: 'flex', gap: 0.75, ml: 'auto' }}>
            {[
              { v: '0', label: 'Metric (cm/kg)' },
              { v: '1', label: 'Imperial (in/lb)' }
            ].map(opt => (
              <Chip
                key={opt.v}
                label={opt.label}
                size='small'
                onClick={() => handleInputChange('unitSystem')({ target: { value: opt.v } })}
                color={formData.unitSystem === opt.v ? 'primary' : 'default'}
                variant={formData.unitSystem === opt.v ? 'filled' : 'outlined'}
                disabled={isLoading}
                sx={{ cursor: 'pointer', fontWeight: 600, fontSize: '0.72rem', height: 24 }}
              />
            ))}
          </Box>
        </Box>
      </Grid>

      {/* 6 parameter cards — 2 per row */}
      <Grid size={{ xs: 12 }}>
        <SL icon='ri-ruler-line' label={t?.form?.sections?.distances ?? 'Distances & Angles'} />
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1 }}>
          {PARAM_META.map(({ key, icon, color, tooltipKey, unitKey }) => (
            <Box
              key={key}
              sx={{
                p: 1.25,
                borderRadius: '10px',
                border: '1px solid',
                borderColor: errors[key] ? 'error.light' : 'divider',
                bgcolor: errors[key] ? 'error.lighter' : 'background.paper',
                transition: 'border-color 0.2s',
                '&:focus-within': { borderColor: color, boxShadow: `0 0 0 2px ${color}22` }
              }}
            >
              {/* Icon + label row */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.75 }}>
                <Box
                  sx={{
                    width: 22,
                    height: 22,
                    borderRadius: '6px',
                    bgcolor: `${color}18`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}
                >
                  <i className={icon} style={{ fontSize: 11, color }} />
                </Box>
                <Typography
                  variant='caption'
                  fontWeight={700}
                  color='text.secondary'
                  sx={{ fontSize: '0.7rem', lineHeight: 1.2 }}
                >
                  {labelMap[key]}
                </Typography>
                {t?.form?.tooltips?.[tooltipKey] && (
                  <Tooltip title={t.form.tooltips[tooltipKey]} arrow placement='top'>
                    <Box component='span' sx={{ ml: 'auto', cursor: 'help' }}>
                      <i className='ri-question-line' style={{ fontSize: 11, opacity: 0.35 }} />
                    </Box>
                  </Tooltip>
                )}
              </Box>
              {/* Input */}
              <TextField
                fullWidth
                size='small'
                type='number'
                placeholder='0'
                value={formData[key]}
                onChange={handleInputChange(key)}
                error={!!errors[key]}
                disabled={isLoading}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position='end'>
                      <Typography
                        variant='caption'
                        color='text.disabled'
                        sx={{ fontSize: '0.7rem', whiteSpace: 'nowrap' }}
                      >
                        {unitMap[unitKey]}
                      </Typography>
                    </InputAdornment>
                  )
                }}
                sx={{
                  '& .MuiOutlinedInput-root': { borderRadius: '6px', bgcolor: 'action.hover' },
                  '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
                  '& .MuiOutlinedInput-input': { fontSize: '0.9rem', fontWeight: 700, py: '5px', px: '8px' }
                }}
              />
              {errors[key] && (
                <Typography
                  variant='caption'
                  color='error.main'
                  sx={{ fontSize: '0.68rem', mt: 0.25, display: 'block' }}
                >
                  {errors[key]}
                </Typography>
              )}
            </Box>
          ))}
        </Box>
      </Grid>

      {/* Duration + Coupling — always side by side on one row */}
      <Grid size={{ xs: 12 }}>
        <SL icon='ri-settings-3-line' label={t?.form?.sections?.conditions ?? 'Work Conditions'} />
        <Grid container spacing={1.5}>
          <Grid size={{ xs: 6 }}>
            <FL
              icon='ri-time-line'
              label={t?.form?.fields?.duration ?? 'Work Duration'}
              required
              tooltip={t?.form?.tooltips?.duration ?? '1 = ≤1 hour, 2 = 1–2 hours, 3 = 2–8 hours'}
            />
            <Box sx={{ display: 'flex', gap: 0.75 }}>
              {[
                { v: '1', label: t?.form?.durationOptions?.short ?? '≤ 1h', icon: 'ri-time-line' },
                { v: '2', label: t?.form?.durationOptions?.medium ?? '1–2h', icon: 'ri-timer-line' },
                { v: '3', label: t?.form?.durationOptions?.long ?? '2–8h', icon: 'ri-timer-2-line' }
              ].map(opt => (
                <Box
                  key={opt.v}
                  onClick={() => !isLoading && handleInputChange('duration')({ target: { value: opt.v } })}
                  sx={{
                    flex: 1,
                    px: 0.5,
                    py: 0.6,
                    borderRadius: '8px',
                    border: '1.5px solid',
                    borderColor: formData.duration === opt.v ? 'primary.main' : 'divider',
                    bgcolor: formData.duration === opt.v ? 'primary.lighter' : 'background.paper',
                    cursor: isLoading ? 'default' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 0.5,
                    transition: 'all 0.15s'
                  }}
                >
                  <i
                    className={opt.icon}
                    style={{
                      fontSize: 12,
                      color:
                        formData.duration === opt.v
                          ? 'var(--mui-palette-primary-main)'
                          : 'var(--mui-palette-text-disabled)',
                      flexShrink: 0
                    }}
                  />
                  <Typography
                    variant='caption'
                    fontWeight={700}
                    color={formData.duration === opt.v ? 'primary.main' : 'text.secondary'}
                    sx={{ fontSize: '0.7rem', whiteSpace: 'nowrap' }}
                  >
                    {opt.label}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Grid>
          <Grid size={{ xs: 6 }}>
            <FL
              icon='ri-hand-coin-line'
              label={t?.form?.fields?.coupling ?? 'Coupling Quality'}
              tooltip={t?.form?.tooltips?.coupling ?? 'Quality of hand-to-object grip'}
            />
            <Box sx={{ display: 'flex', gap: 0.75 }}>
              {[
                { v: '1', label: t?.form?.couplingOptions?.good ?? 'Good', color: '#10b981' },
                { v: '2', label: t?.form?.couplingOptions?.fair ?? 'Fair', color: '#f59e0b' },
                { v: '3', label: t?.form?.couplingOptions?.poor ?? 'Poor', color: '#ef4444' }
              ].map(opt => (
                <Box
                  key={opt.v}
                  onClick={() => !isLoading && handleInputChange('coupling')({ target: { value: opt.v } })}
                  sx={{
                    flex: 1,
                    px: 0.5,
                    py: 0.6,
                    borderRadius: '8px',
                    border: '1.5px solid',
                    borderColor: formData.coupling === opt.v ? opt.color : 'divider',
                    bgcolor: formData.coupling === opt.v ? `${opt.color}18` : 'background.paper',
                    cursor: isLoading ? 'default' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 0.5,
                    transition: 'all 0.15s'
                  }}
                >
                  <i
                    className='ri-hand-coin-line'
                    style={{
                      fontSize: 12,
                      color: formData.coupling === opt.v ? opt.color : 'var(--mui-palette-text-disabled)',
                      flexShrink: 0
                    }}
                  />
                  <Typography
                    variant='caption'
                    fontWeight={700}
                    sx={{
                      fontSize: '0.7rem',
                      whiteSpace: 'nowrap',
                      color: formData.coupling === opt.v ? opt.color : 'text.secondary'
                    }}
                  >
                    {opt.label}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Grid>
        </Grid>
      </Grid>
    </Grid>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

const AddNioshModal = ({
  open,
  onClose,
  onSuccess,
  departments: ssrDepartments = [],
  users: ssrUsers = [],
  sites: ssrSites = []
}: AddNioshModalProps) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const dict = useDictionary()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const t = (dict as any)?.niosh

  const [currentStep, setCurrentStep] = useState(0)
  const [calculating, setCalculating] = useState(false)
  const [saving, setSaving] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [departments, setDepartments] = useState<Department[]>(ssrDepartments)
  const [users, setUsers] = useState<User[]>(ssrUsers)
  const [sites, setSites] = useState<Site[]>(ssrSites)

  // Ref to scroll body back to top on every step change
  const bodyRef = useRef<HTMLDivElement | null>(null)

  const {
    formData,
    errors,
    result,
    hasCalculated,
    handleInputChange,
    validate,
    getFinalPayload,
    setCalculationResult,
    resetForm
  } = useNioshForm()

  useEffect(() => {
    if (ssrDepartments.length > 0) setDepartments(ssrDepartments)
    if (ssrUsers.length > 0) setUsers(ssrUsers)

    if (ssrSites.length > 0) setSites(ssrSites)
    else {
      // CSR fallback — fetch sites if SSR didn't provide them
      import('@/libs/axios').then(({ default: axiosInstance }) =>
        axiosInstance
          .get('/Sites/paged', { params: { Page: 1, PageSize: 500 } })
          .then(r => {
            const data = r.data

            setSites(Array.isArray(data) ? data : (data?.items ?? data?.data ?? []))
          })
          .catch(() => {})
      )
    }
  }, [ssrDepartments, ssrUsers, ssrSites])

  useEffect(() => {
    if (open) {
      resetForm()
      setCurrentStep(0)
      setSubmitError(null)
    }
  }, [open, resetForm])

  // Scroll body to top whenever the step changes
  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = 0
    }
  }, [currentStep])

  const isLoading = calculating || saving

  const STEPS = [
    t?.form?.wizard?.stepTaskInfo ?? 'Task Info',
    t?.form?.wizard?.stepParameters ?? 'Parameters',
    t?.form?.wizard?.stepResults ?? 'Results'
  ]

  const isStep0Valid = () => formData.taskName.trim().length > 0 && formData.analystUserId.trim().length > 0

  const isStep1Valid = () =>
    (['h', 'v', 'd', 'a', 'f', 'loadWeight'] as const).every(k => formData[k] !== '' && !isNaN(parseFloat(formData[k])))

  const isCurrentStepValid = () =>
    currentStep === 0 ? isStep0Valid() : currentStep === 1 ? isStep1Valid() : hasCalculated

  const handleNext = () => {
    if (currentStep === 1 && !isStep1Valid()) {
      validate()
      
return
    }

    setSubmitError(null)
    setCurrentStep(s => s + 1)
  }

  const handleBack = () => {
    setSubmitError(null)
    setCurrentStep(s => s - 1)
  }

  const handleCalculate = async () => {
    setCalculating(true)
    setSubmitError(null)

    try {
      const payload = getFinalPayload()
      const res = await calculateNioshAction(payload)

      if (!res.success || !res.data) throw new Error(res.error ?? t?.form?.calculateFailed ?? 'Calculation failed')
      setCalculationResult(res.data)
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string; title?: string } } })?.response?.data?.message ||
        (err as { response?: { data?: { message?: string; title?: string } } })?.response?.data?.title ||
        (err instanceof Error ? err.message : 'An unexpected error occurred')

      setSubmitError(msg)
    } finally {
      setCalculating(false)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    setSubmitError(null)

    try {
      const payload = getFinalPayload()
      const res = await calculateAndSaveNioshAction(payload)

      if (!res.success) throw new Error(res.error ?? t?.form?.saveFailed ?? 'Failed to save analysis')

      if (!res.data?.savedAnalysisId) {
        setSubmitError(t?.form?.saveNotPersisted ?? 'Analysis was calculated but could not be saved. Please try again.')
        
return
      }

      onSuccess()
      onClose()
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string; title?: string } } })?.response?.data?.message ||
        (err as { response?: { data?: { message?: string; title?: string } } })?.response?.data?.title ||
        (err instanceof Error ? err.message : 'An unexpected error occurred')

      setSubmitError(msg)
    } finally {
      setSaving(false)
    }
  }

  const isLastStep = currentStep === STEPS.length - 1

  // Arrow icons flip based on text direction — matches ModalFooter.tsx pattern
  const theme = useTheme()
  const isRtl = theme.direction === 'rtl'
  const backArrow = isRtl ? 'ri-arrow-right-line' : 'ri-arrow-left-line'
  const nextArrow = isRtl ? 'ri-arrow-left-line' : 'ri-arrow-right-line'

  // ── Step 2 input summary pills ──
  const isMetric = formData.unitSystem === '0'

  const summaryItems = [
    { label: 'H', value: formData.h, unit: isMetric ? 'cm' : 'in', color: '#6366f1' },
    { label: 'V', value: formData.v, unit: isMetric ? 'cm' : 'in', color: '#8b5cf6' },
    { label: 'D', value: formData.d, unit: isMetric ? 'cm' : 'in', color: '#06b6d4' },
    { label: 'A', value: formData.a, unit: '°', color: '#f59e0b' },
    { label: 'F', value: formData.f, unit: '/min', color: '#10b981' },
    { label: 'W', value: formData.loadWeight, unit: isMetric ? 'kg' : 'lb', color: '#ef4444' }
  ]

  return (
    <Modal open={open} onClose={isLoading ? undefined : onClose}>
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: { xs: '96%', sm: '92%', md: '88%', lg: '82%' },
          maxWidth: '1080px',
          height: { xs: '96vh', md: '90vh' },
          maxHeight: '90vh',
          bgcolor: 'background.paper',
          borderRadius: '16px',
          boxShadow: theme =>
            theme.palette.mode === 'dark'
              ? '0 24px 64px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.06)'
              : '0 24px 64px rgba(0,0,0,0.16), 0 0 0 1px rgba(0,0,0,0.04)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {/* ── Header ── */}
        <Box
          sx={{
            px: 2.5,
            py: 1.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid',
            borderColor: 'divider',
            flexShrink: 0,
            background: theme =>
              theme.palette.mode === 'dark'
                ? 'linear-gradient(135deg, rgba(var(--mui-palette-primary-mainChannel)/0.15) 0%, rgba(var(--mui-palette-background-paperChannel)/1) 60%)'
                : 'linear-gradient(135deg, rgba(var(--mui-palette-primary-mainChannel)/0.08) 0%, rgba(var(--mui-palette-background-paperChannel)/1) 60%)'
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: '10px',
                flexShrink: 0,
                background:
                  'linear-gradient(135deg, var(--mui-palette-primary-light), var(--mui-palette-primary-dark))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(var(--mui-palette-primary-mainChannel)/0.35)'
              }}
            >
              <i className='ri-scales-3-line' style={{ fontSize: 18, color: '#fff' }} />
            </Box>
            <Box>
              <Typography variant='subtitle1' fontWeight={800} sx={{ lineHeight: 1.2 }}>
                {t?.form?.title ?? 'NIOSH Lifting Analysis'}
              </Typography>
              <Typography variant='caption' color='text.secondary' sx={{ lineHeight: 1.2 }}>
                {t?.form?.subtitle ?? 'Calculate Lifting Index & Recommended Weight Limit'}
              </Typography>
            </Box>
          </Box>
          <IconButton
            onClick={onClose}
            disabled={isLoading}
            size='small'
            sx={{
              color: 'text.secondary',
              borderRadius: '8px',
              border: '1px solid',
              borderColor: 'divider',
              '&:hover': { color: 'error.main', borderColor: 'error.light', bgcolor: 'error.lighter' }
            }}
          >
            <i className='ri-close-line' style={{ fontSize: 18 }} />
          </IconButton>
        </Box>

        {/* ── Stepper ── */}
        <Box
          sx={{
            px: 3,
            py: 1,
            borderBottom: '1px solid',
            borderColor: 'divider',
            flexShrink: 0,
            bgcolor: theme =>
              theme.palette.mode === 'dark'
                ? 'rgba(var(--mui-palette-background-defaultChannel)/0.4)'
                : 'rgba(var(--mui-palette-background-defaultChannel)/0.6)'
          }}
        >
          <Stepper
            activeStep={currentStep}
            alternativeLabel
            sx={{
              '& .MuiStepLabel-label': { fontWeight: 600, fontSize: '0.78rem', mt: 0.5 },
              '& .MuiStepLabel-label.Mui-active': { fontWeight: 700, color: 'primary.main' },
              '& .MuiStepConnector-line': { borderTopWidth: 2 },
              '& .MuiStepIcon-root': { fontSize: '1.3rem' },
              '& .MuiStepIcon-root.Mui-active': { color: 'primary.main' },
              '& .MuiStepIcon-root.Mui-completed': { color: 'success.main' }
            }}
          >
            {STEPS.map(label => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </Box>

        {/* ── Body ── */}
        <Box ref={bodyRef} sx={{ flex: 1, minHeight: 0, overflowY: 'auto', p: 2 }}>
          {submitError && (
            <Alert
              severity='error'
              onClose={() => setSubmitError(null)}
              sx={{ mb: 2, borderRadius: '8px', py: 0.5 }}
              icon={<i className='ri-error-warning-line' style={{ fontSize: 16 }} />}
            >
              {submitError}
            </Alert>
          )}

          <Grid container spacing={2} sx={{ height: '100%' }}>
            {/* ── Left: step content ── */}
            <Grid size={{ xs: 12, md: 7 }}>
              {currentStep === 0 && (
                <StepTaskInfo
                  formData={formData}
                  errors={errors}
                  isLoading={isLoading}
                  departments={departments}
                  users={users}
                  sites={sites}
                  handleInputChange={handleInputChange}
                  t={t}
                />
              )}

              {currentStep === 1 && (
                <StepLiftingParams
                  formData={formData}
                  errors={errors}
                  isLoading={isLoading}
                  handleInputChange={handleInputChange}
                  t={t}
                />
              )}

              {currentStep === 2 && (
                <Box>
                  {/* ── Review Panel ── */}
                  <Box sx={{ mb: 2 }}>
                    {/* Section label */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                      <Box
                        sx={{
                          width: 24,
                          height: 24,
                          borderRadius: '6px',
                          bgcolor: 'primary.lighter',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}
                      >
                        <i className='ri-eye-line' style={{ fontSize: 12, color: 'var(--mui-palette-primary-main)' }} />
                      </Box>
                      <Typography
                        variant='caption'
                        fontWeight={700}
                        color='text.primary'
                        sx={{ textTransform: 'uppercase', letterSpacing: 0.7, fontSize: '0.72rem' }}
                      >
                        {t?.form?.sections?.inputSummary ?? 'Review Before Calculating'}
                      </Typography>
                      <Box sx={{ flex: 1, height: '1px', bgcolor: 'divider' }} />
                    </Box>

                    {/* Task info card */}
                    <Box
                      sx={{
                        p: 1.5,
                        mb: 1.25,
                        borderRadius: '10px',
                        border: '1px solid',
                        borderColor: 'divider',
                        bgcolor: 'background.paper'
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 1.25 }}>
                        <i
                          className='ri-task-line'
                          style={{ fontSize: 13, color: 'var(--mui-palette-primary-main)' }}
                        />
                        <Typography
                          variant='caption'
                          fontWeight={700}
                          color='primary.main'
                          sx={{ textTransform: 'uppercase', letterSpacing: 0.6, fontSize: '0.68rem' }}
                        >
                          {t?.form?.sections?.taskInfo ?? 'Task Information'}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
                        {[
                          { icon: 'ri-clipboard-line', label: t?.form?.fields?.taskName ?? 'Task', value: formData.taskName, full: true },
                          {
                            icon: 'ri-user-star-line',
                            label: t?.form?.fields?.analyst ?? 'Analyst',
                            value:
                              users.find(u => u.id === formData.analystUserId)?.[isAr ? 'fullNameAr' : 'fullName'] ||
                              formData.analystUserId ||
                              '—'
                          },
                          {
                            icon: 'ri-building-line',
                            label: t?.form?.fields?.department ?? 'Department',
                            value: departments.find(d => d.id === formData.departmentId)?.[isAr ? 'nameAr' : 'name'] || '—'
                          },
                          {
                            icon: 'ri-user-line',
                            label: t?.form?.fields?.employee ?? 'Employee',
                            value: users.find(u => u.id === formData.employeeId)?.[isAr ? 'fullNameAr' : 'fullName'] || '—'
                          },
                          { icon: 'ri-map-pin-2-line', label: t?.form?.fields?.locationName ?? 'Location', value: formData.locationName || '—' },
                          { icon: 'ri-sticky-note-line', label: t?.form?.fields?.notes ?? 'Notes', value: formData.notes || '—' }
                        ].map(({ icon, label, value, full }) => (
                          <Box key={label} sx={{ gridColumn: full ? '1 / -1' : 'auto' }}>
                            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.6 }}>
                              <i
                                className={icon}
                                style={{
                                  fontSize: 12,
                                  color: 'var(--mui-palette-text-secondary)',
                                  marginTop: 1,
                                  flexShrink: 0,
                                  opacity: 0.6
                                }}
                              />
                              <Box>
                                <Typography
                                  variant='caption'
                                  color='text.disabled'
                                  sx={{ fontSize: '0.67rem', display: 'block', lineHeight: 1.2 }}
                                >
                                  {label}
                                </Typography>
                                <Typography
                                  variant='body2'
                                  fontWeight={600}
                                  sx={{ fontSize: '0.82rem', lineHeight: 1.3, wordBreak: 'break-word' }}
                                >
                                  {value}
                                </Typography>
                              </Box>
                            </Box>
                          </Box>
                        ))}
                      </Box>
                    </Box>

                    {/* Parameters card */}
                    <Box
                      sx={{
                        p: 1.5,
                        borderRadius: '10px',
                        border: '1px solid',
                        borderColor: 'divider',
                        bgcolor: 'background.paper'
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 1.25 }}>
                        <i
                          className='ri-ruler-line'
                          style={{ fontSize: 13, color: 'var(--mui-palette-primary-main)' }}
                        />
                        <Typography
                          variant='caption'
                          fontWeight={700}
                          color='primary.main'
                          sx={{ textTransform: 'uppercase', letterSpacing: 0.6, fontSize: '0.68rem' }}
                        >
                          {t?.form?.sections?.measurements ?? 'Lifting Parameters'}
                        </Typography>
                        <Box
                          sx={{
                            ml: 'auto',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.5,
                            px: 1,
                            py: 0.25,
                            borderRadius: '20px',
                            bgcolor: 'action.hover',
                            border: '1px solid',
                            borderColor: 'divider'
                          }}
                        >
                          <i className='ri-ruler-2-line' style={{ fontSize: 10, opacity: 0.5 }} />
                          <Typography
                            variant='caption'
                            color='text.secondary'
                            sx={{ fontSize: '0.68rem', fontWeight: 600 }}
                          >
                            {isMetric
                              ? (t?.enums?.unitSystem?.['0'] ?? 'Metric')
                              : (t?.enums?.unitSystem?.['1'] ?? 'Imperial')}
                          </Typography>
                        </Box>
                      </Box>
                      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1 }}>
                        {[
                          {
                            icon: 'ri-arrow-left-right-line',
                            color: '#6366f1',
                            label: t?.form?.fields?.h ?? 'Horizontal (H)',
                            value: formData.h,
                            unit: isMetric ? 'cm' : 'in'
                          },
                          {
                            icon: 'ri-arrow-up-down-line',
                            color: '#8b5cf6',
                            label: t?.form?.fields?.v ?? 'Vertical (V)',
                            value: formData.v,
                            unit: isMetric ? 'cm' : 'in'
                          },
                          {
                            icon: 'ri-route-line',
                            color: '#06b6d4',
                            label: t?.form?.fields?.d ?? 'Travel (D)',
                            value: formData.d,
                            unit: isMetric ? 'cm' : 'in'
                          },
                          {
                            icon: 'ri-rotate-lock-line',
                            color: '#f59e0b',
                            label: t?.form?.fields?.a ?? 'Angle (A)',
                            value: formData.a,
                            unit: '°'
                          },
                          {
                            icon: 'ri-repeat-line',
                            color: '#10b981',
                            label: t?.form?.fields?.f ?? 'Frequency (F)',
                            value: formData.f,
                            unit: '/min'
                          },
                          {
                            icon: 'ri-scales-3-line',
                            color: '#ef4444',
                            label: t?.form?.fields?.loadWeight ?? 'Load Weight',
                            value: formData.loadWeight,
                            unit: isMetric ? 'kg' : 'lb'
                          }
                        ].map(({ icon, color, label, value, unit }) => (
                          <Box
                            key={label}
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 0.75,
                              p: 0.75,
                              borderRadius: '8px',
                              bgcolor: 'action.hover'
                            }}
                          >
                            <Box
                              sx={{
                                width: 22,
                                height: 22,
                                borderRadius: '6px',
                                bgcolor: `${color}18`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0
                              }}
                            >
                              <i className={icon} style={{ fontSize: 11, color }} />
                            </Box>
                            <Box sx={{ minWidth: 0 }}>
                              <Typography
                                variant='caption'
                                color='text.disabled'
                                sx={{ fontSize: '0.65rem', display: 'block', lineHeight: 1.1 }}
                              >
                                {label}
                              </Typography>
                              <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.3 }}>
                                <Typography
                                  variant='body2'
                                  fontWeight={800}
                                  sx={{
                                    fontSize: '0.88rem',
                                    lineHeight: 1.2,
                                    color: value !== '' ? 'text.primary' : 'text.disabled'
                                  }}
                                >
                                  {value !== '' && value !== undefined ? value : '—'}
                                </Typography>
                                <Typography variant='caption' color='text.disabled' sx={{ fontSize: '0.65rem' }}>
                                  {unit}
                                </Typography>
                              </Box>
                            </Box>
                          </Box>
                        ))}
                      </Box>
                      {/* Duration + Coupling inline */}
                      <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                        {[
                          {
                            icon: 'ri-time-line',
                            label: t?.form?.fields?.duration ?? 'Duration',
                            value:
                              formData.duration === '1'
                                ? (t?.form?.durationOptions?.short ?? '≤ 1 hour')
                                : formData.duration === '2'
                                  ? (t?.form?.durationOptions?.medium ?? '1–2 hours')
                                  : (t?.form?.durationOptions?.long ?? '2–8 hours')
                          },
                          {
                            icon: 'ri-hand-coin-line',
                            label: t?.form?.fields?.coupling ?? 'Coupling',
                            value:
                              formData.coupling === '1'
                                ? (t?.form?.couplingOptions?.good ?? 'Good')
                                : formData.coupling === '2'
                                  ? (t?.form?.couplingOptions?.fair ?? 'Fair')
                                  : (t?.form?.couplingOptions?.poor ?? 'Poor')
                          }
                        ].map(({ icon, label, value }) => (
                          <Box
                            key={label}
                            sx={{
                              flex: 1,
                              display: 'flex',
                              alignItems: 'center',
                              gap: 0.75,
                              p: 0.75,
                              borderRadius: '8px',
                              bgcolor: 'action.hover'
                            }}
                          >
                            <i
                              className={icon}
                              style={{
                                fontSize: 13,
                                color: 'var(--mui-palette-text-secondary)',
                                opacity: 0.6,
                                flexShrink: 0
                              }}
                            />
                            <Box>
                              <Typography
                                variant='caption'
                                color='text.disabled'
                                sx={{ fontSize: '0.65rem', display: 'block', lineHeight: 1.1 }}
                              >
                                {label}
                              </Typography>
                              <Typography
                                variant='body2'
                                fontWeight={700}
                                sx={{ fontSize: '0.82rem', lineHeight: 1.2 }}
                              >
                                {value}
                              </Typography>
                            </Box>
                          </Box>
                        ))}
                      </Box>
                    </Box>
                  </Box>

                  {/* Calculate button */}
                  {!hasCalculated && (
                    <Button
                      variant='contained'
                      fullWidth
                      size='large'
                      onClick={handleCalculate}
                      disabled={calculating}
                      startIcon={
                        calculating ? (
                          <CircularProgress size={16} color='inherit' />
                        ) : (
                          <i className='ri-calculator-line' />
                        )
                      }
                      sx={{
                        borderRadius: '10px',
                        textTransform: 'none',
                        fontWeight: 700,
                        py: 1.25,
                        mb: 1.5,
                        fontSize: '0.95rem',
                        background:
                          'linear-gradient(135deg, var(--mui-palette-primary-main), var(--mui-palette-primary-dark))',
                        boxShadow: '0 4px 14px rgba(var(--mui-palette-primary-mainChannel)/0.4)'
                      }}
                    >
                      {calculating
                        ? (t?.form?.calculating ?? 'Calculating...')
                        : (t?.form?.calculate ?? 'Calculate Lifting Index')}
                    </Button>
                  )}

                  {/* Result card */}
                  {result && (
                    <>
                      <NioshResultCard result={result} />
                      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1 }}>
                        <Button
                          variant='text'
                          size='small'
                          onClick={handleCalculate}
                          disabled={calculating}
                          startIcon={<i className='ri-refresh-line' />}
                          sx={{ color: 'text.secondary', textTransform: 'none', fontSize: '0.78rem' }}
                        >
                          {t?.form?.recalculate ?? 'Recalculate'}
                        </Button>
                      </Box>
                    </>
                  )}
                </Box>
              )}
            </Grid>

            {/* ── Right: guidance card — always visible ── */}
            <Grid size={{ xs: 12, md: 5 }} sx={{ display: { xs: 'none', md: 'block' } }}>
              <Box sx={{ height: '100%', minHeight: 400 }}>
                <GuidancePanel t={t} />
              </Box>
            </Grid>
          </Grid>
        </Box>

        {/* ── Footer ── */}
        <Box
          sx={{
            px: 2.5,
            py: 1.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid',
            borderColor: 'divider',
            flexShrink: 0,
            flexWrap: 'wrap',
            gap: 1,
            bgcolor: theme =>
              theme.palette.mode === 'dark'
                ? 'rgba(var(--mui-palette-background-defaultChannel)/0.4)'
                : 'rgba(var(--mui-palette-background-defaultChannel)/0.6)'
          }}
        >
          {/* Left: Cancel/Back + step dots */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Button
              variant='outlined'
              color='secondary'
              size='small'
              onClick={currentStep === 0 ? onClose : handleBack}
              disabled={isLoading}
              startIcon={
                currentStep === 0 ? (
                  <i className='ri-close-line' style={{ fontSize: 14 }} />
                ) : (
                  <i className={backArrow} style={{ fontSize: 14 }} />
                )
              }
              sx={{ borderRadius: '8px', textTransform: 'none', fontWeight: 600, px: 2 }}
            >
              {currentStep === 0 ? (t?.form?.cancel ?? 'Cancel') : (t?.form?.back ?? 'Back')}
            </Button>
            <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center' }}>
              {STEPS.map((_, i) => (
                <Box
                  key={i}
                  sx={{
                    width: i === currentStep ? 18 : 6,
                    height: 6,
                    borderRadius: '10px',
                    transition: 'all 0.3s ease',
                    bgcolor: i === currentStep ? 'primary.main' : i < currentStep ? 'primary.light' : 'divider',
                    opacity: i < currentStep ? 0.6 : 1
                  }}
                />
              ))}
            </Box>
          </Box>

          {/* Right: step counter + Next/Save */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Typography variant='caption' color='text.disabled' sx={{ fontWeight: 600 }}>
              {currentStep + 1} / {STEPS.length}
            </Typography>
            {!isLastStep ? (
              <Button
                variant='contained'
                size='small'
                onClick={handleNext}
                disabled={isLoading || !isCurrentStepValid()}
                endIcon={<i className={nextArrow} style={{ fontSize: 14 }} />}
                sx={{
                  borderRadius: '8px',
                  textTransform: 'none',
                  fontWeight: 700,
                  px: 2.5,
                  boxShadow: '0 4px 12px rgba(var(--mui-palette-primary-mainChannel)/0.35)'
                }}
              >
                {t?.form?.next ?? 'Next'}
              </Button>
            ) : (
              <Button
                variant='contained'
                size='small'
                onClick={handleSave}
                disabled={isLoading || !hasCalculated}
                startIcon={
                  saving ? (
                    <CircularProgress size={13} color='inherit' />
                  ) : (
                    <i className='ri-save-3-line' style={{ fontSize: 14 }} />
                  )
                }
                sx={{
                  borderRadius: '8px',
                  textTransform: 'none',
                  fontWeight: 700,
                  px: 2.5,
                  background:
                    'linear-gradient(135deg, var(--mui-palette-success-main), var(--mui-palette-success-dark))',
                  boxShadow: '0 4px 12px rgba(var(--mui-palette-success-mainChannel)/0.35)'
                }}
              >
                {saving ? (t?.form?.saving ?? 'Saving...') : (t?.form?.save ?? 'Save Analysis')}
              </Button>
            )}
          </Box>
        </Box>
      </Box>
    </Modal>
  )
}

export default AddNioshModal
