'use client'

import { useState, useEffect, useMemo, useRef } from 'react'
import { Box, TextField, Button, IconButton, Typography, Chip, Autocomplete, InputAdornment } from '@mui/material'
import type { EnvironmentalTemplateListItemDTO } from '@/services/operations-safety-services/environmental'
import { useEnvironmentalTranslations } from '@/hooks/useEnvironmentalTranslations'

const INPUT_HEIGHT = 40

const makeFieldSx = (active: boolean) => ({
  '& .MuiOutlinedInput-root': {
    height: INPUT_HEIGHT,
    overflow: 'hidden',
    borderRadius: '10px',
    transition: 'box-shadow 0.2s, border-color 0.2s',
    bgcolor: active ? 'primary.lighter' : 'transparent',
    '& fieldset': {
      borderColor: active ? 'primary.light' : 'divider',
      borderWidth: active ? '2px' : '1.5px'
    },
    '&:hover fieldset': { borderColor: 'primary.light' },
    '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' },
    '&.Mui-focused': { boxShadow: '0 0 0 3px rgba(var(--mui-palette-primary-mainChannel) / 0.10)' }
  },
  '& .MuiOutlinedInput-input': { fontSize: '0.875rem', py: 0 },
  '& .MuiAutocomplete-endAdornment': { top: '50%', transform: 'translateY(-50%)' }
})

// Debounced search input — fires onChange only after user interaction, not on mount
const DebouncedInput = ({
  value: initialValue,
  onChange,
  debounce = 400,
  ...props
}: {
  value: string
  onChange: (value: string) => void
  debounce?: number
} & Omit<React.ComponentProps<typeof TextField>, 'onChange'>) => {
  const [value, setValue] = useState(initialValue)
  const isMounted = useRef(false)

  useEffect(() => {
    setValue(initialValue)
  }, [initialValue])

  useEffect(() => {
    if (!isMounted.current) {
      isMounted.current = true
      return
    }
    const timer = setTimeout(() => onChange(value), debounce)
    return () => clearTimeout(timer)
  }, [value, debounce, onChange])

  return (
    <TextField
      {...props}
      value={value}
      onChange={e => setValue(e.target.value)}
      size='small'
      suppressHydrationWarning
    />
  )
}

export interface CaseFilters {
  searchTerm: string
  status: string
  caseTypeId: string
  from: string
  to: string
}

interface CaseTableFiltersProps {
  filters: CaseFilters
  templates: EnvironmentalTemplateListItemDTO[]
  langValue: string
  onFiltersChange: (filters: CaseFilters) => void
  onClearFilters: () => void
}

const CaseTableFilters = ({
  filters,
  templates,
  langValue,
  onFiltersChange,
  onClearFilters
}: CaseTableFiltersProps) => {
  const t = useEnvironmentalTranslations()
  const isAr = langValue === 'ar'

  const STATUS_OPTIONS = [
    { value: '', label: t.filter.allStatuses },
    { value: '1', label: t.status.open },
    { value: '2', label: t.status.closed }
  ]

  // Build case type options from templates (unique caseTypeId)
  const CASE_TYPE_OPTIONS = useMemo(() => {
    const seen = new Set<string>()
    const opts: { value: string; label: string }[] = [{ value: '', label: t.filter.allTypes }]
    templates.forEach(tmpl => {
      if (!seen.has(tmpl.caseTypeId)) {
        seen.add(tmpl.caseTypeId)
        opts.push({
          value: tmpl.caseTypeId,
          // Data localization — select correct field by locale
          label: isAr ? tmpl.caseTypeNameAr : tmpl.caseTypeName
        })
      }
    })
    return opts
  }, [templates, isAr, t.filter.allTypes])

  const selectedStatus = STATUS_OPTIONS.find(o => o.value === filters.status) ?? STATUS_OPTIONS[0]
  const selectedType = CASE_TYPE_OPTIONS.find(o => o.value === filters.caseTypeId) ?? CASE_TYPE_OPTIONS[0]

  const activeCount =
    (filters.searchTerm ? 1 : 0) +
    (filters.status ? 1 : 0) +
    (filters.caseTypeId ? 1 : 0) +
    (filters.from ? 1 : 0) +
    (filters.to ? 1 : 0)

  const hasActive = activeCount > 0

  return (
    <Box
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: '14px',
        bgcolor: 'background.paper',
        overflow: 'hidden'
      }}
    >
      {/* Header bar */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 2.5,
          py: 1.25,
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: 'action.hover'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <i className='ri-filter-3-line' style={{ fontSize: 15, opacity: 0.6 }} />
          <Typography
            variant='caption'
            fontWeight={700}
            color='text.secondary'
            sx={{ textTransform: 'uppercase', letterSpacing: 0.6 }}
          >
            {t.filter.label}
          </Typography>
          {activeCount > 0 && (
            <Chip
              label={activeCount}
              size='small'
              color='primary'
              sx={{ height: 18, fontSize: '0.7rem', fontWeight: 700, '& .MuiChip-label': { px: 0.75 } }}
            />
          )}
        </Box>
        {hasActive && (
          <Button
            size='small'
            variant='text'
            onClick={onClearFilters}
            sx={{
              fontSize: '0.75rem',
              color: 'error.main',
              py: 0.25,
              px: 1,
              minWidth: 0,
              borderRadius: '6px',
              '&:hover': { bgcolor: 'error.lighter' }
            }}
          >
            {t.filter.clearAll}
          </Button>
        )}
      </Box>

      {/* Filter fields */}
      <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-end', flexWrap: 'wrap', px: 2.5, py: 2 }}>
        {/* Search */}
        <Box sx={{ flex: '1 1 180px', minWidth: 160 }}>
          <Typography
            variant='caption'
            fontWeight={600}
            color='text.secondary'
            sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}
          >
            {t.filter.search}
          </Typography>
          <DebouncedInput
            fullWidth
            placeholder={t.filter.searchPlaceholder}
            value={filters.searchTerm}
            onChange={v => onFiltersChange({ ...filters, searchTerm: v })}
            InputProps={{
              startAdornment: (
                <InputAdornment position='start'>
                  <i className='ri-search-line' style={{ fontSize: 15, opacity: 0.45 }} />
                </InputAdornment>
              ),
              endAdornment: filters.searchTerm ? (
                <InputAdornment position='end'>
                  <IconButton
                    size='small'
                    onClick={() => onFiltersChange({ ...filters, searchTerm: '' })}
                    edge='end'
                    sx={{ p: 0.25 }}
                  >
                    <i className='ri-close-line' style={{ fontSize: 14 }} />
                  </IconButton>
                </InputAdornment>
              ) : undefined
            }}
            sx={makeFieldSx(!!filters.searchTerm)}
          />
        </Box>

        {/* Status */}
        <Box sx={{ flex: '0 0 auto', minWidth: 130 }}>
          <Typography
            variant='caption'
            fontWeight={600}
            color='text.secondary'
            sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}
          >
            {t.filter.status}
          </Typography>
          <Autocomplete
            size='small'
            options={STATUS_OPTIONS}
            getOptionLabel={o => o.label}
            isOptionEqualToValue={(o, v) => o.value === v.value}
            value={selectedStatus}
            onChange={(_, v) => onFiltersChange({ ...filters, status: v?.value ?? '' })}
            disableClearable
            renderInput={params => (
              <TextField {...params} placeholder={t.filter.allStatuses} sx={makeFieldSx(!!filters.status)} />
            )}
          />
        </Box>

        {/* Case Type */}
        <Box sx={{ flex: '0 0 auto', minWidth: 140 }}>
          <Typography
            variant='caption'
            fontWeight={600}
            color='text.secondary'
            sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}
          >
            {t.filter.caseType}
          </Typography>
          <Autocomplete
            size='small'
            options={CASE_TYPE_OPTIONS}
            getOptionLabel={o => o.label}
            isOptionEqualToValue={(o, v) => o.value === v.value}
            value={selectedType}
            onChange={(_, v) => onFiltersChange({ ...filters, caseTypeId: v?.value ?? '' })}
            disableClearable
            renderInput={params => (
              <TextField {...params} placeholder={t.filter.allTypes} sx={makeFieldSx(!!filters.caseTypeId)} />
            )}
          />
        </Box>

        {/* From Date */}
        <Box sx={{ flex: '0 0 auto', minWidth: 130 }}>
          <Typography
            variant='caption'
            fontWeight={600}
            color='text.secondary'
            sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}
          >
            {t.filter.fromDate}
          </Typography>
          <TextField
            size='small'
            type='date'
            value={filters.from}
            onChange={e => onFiltersChange({ ...filters, from: e.target.value })}
            slotProps={{ inputLabel: { shrink: true } }}
            sx={makeFieldSx(!!filters.from)}
          />
        </Box>

        {/* To Date */}
        <Box sx={{ flex: '0 0 auto', minWidth: 130 }}>
          <Typography
            variant='caption'
            fontWeight={600}
            color='text.secondary'
            sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}
          >
            {t.filter.toDate}
          </Typography>
          <TextField
            size='small'
            type='date'
            value={filters.to}
            onChange={e => onFiltersChange({ ...filters, to: e.target.value })}
            slotProps={{ inputLabel: { shrink: true } }}
            sx={makeFieldSx(!!filters.to)}
          />
        </Box>
      </Box>

      {/* Active filter chips */}
      {activeCount > 0 && (
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', px: 2.5, pb: 1.5, pt: 0 }}>
          {filters.searchTerm && (
            <Chip
              size='small'
              label={`${t.filter.chips.search}: "${filters.searchTerm}"`}
              onDelete={() => onFiltersChange({ ...filters, searchTerm: '' })}
              color='primary'
              variant='outlined'
              sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
            />
          )}
          {filters.status && (
            <Chip
              size='small'
              label={`${t.filter.chips.status}: ${STATUS_OPTIONS.find(o => o.value === filters.status)?.label}`}
              onDelete={() => onFiltersChange({ ...filters, status: '' })}
              color='primary'
              variant='outlined'
              sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
            />
          )}
          {filters.caseTypeId && (
            <Chip
              size='small'
              label={`${t.filter.chips.type}: ${CASE_TYPE_OPTIONS.find(o => o.value === filters.caseTypeId)?.label}`}
              onDelete={() => onFiltersChange({ ...filters, caseTypeId: '' })}
              color='primary'
              variant='outlined'
              sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
            />
          )}
          {filters.from && (
            <Chip
              size='small'
              label={`${t.filter.chips.from}: ${filters.from}`}
              onDelete={() => onFiltersChange({ ...filters, from: '' })}
              color='primary'
              variant='outlined'
              sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
            />
          )}
          {filters.to && (
            <Chip
              size='small'
              label={`${t.filter.chips.to}: ${filters.to}`}
              onDelete={() => onFiltersChange({ ...filters, to: '' })}
              color='primary'
              variant='outlined'
              sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
            />
          )}
        </Box>
      )}
    </Box>
  )
}

export default CaseTableFilters
