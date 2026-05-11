'use client'

import { useState, useEffect, useMemo } from 'react'
import {
  Box,
  TextField,
  Button,
  IconButton,
  Typography,
  Chip,
  Autocomplete,
  InputAdornment,
  Tooltip
} from '@mui/material'
import type { EnvironmentalTemplateListItemDTO } from '@/services/operations-safety-services/environmental'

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

// Debounced search input — mirrors InspectionTableFilters pattern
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

  useEffect(() => {
    setValue(initialValue)
  }, [initialValue])

  useEffect(() => {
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
  const isAr = langValue === 'ar'

  const STATUS_OPTIONS = [
    { value: '', label: isAr ? 'جميع الحالات' : 'All Statuses' },
    { value: '1', label: isAr ? 'مفتوح' : 'Open' },
    { value: '2', label: isAr ? 'مغلق' : 'Closed' }
  ]

  // Build case type options from templates (unique caseTypeId)
  const CASE_TYPE_OPTIONS = useMemo(() => {
    const seen = new Set<string>()
    const opts: { value: string; label: string }[] = [{ value: '', label: isAr ? 'جميع الأنواع' : 'All Types' }]
    templates.forEach(t => {
      if (!seen.has(t.caseTypeId)) {
        seen.add(t.caseTypeId)
        opts.push({
          value: t.caseTypeId,
          label: isAr ? t.caseTypeNameAr : t.caseTypeName
        })
      }
    })
    return opts
  }, [templates, isAr])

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
            {isAr ? 'الفلاتر' : 'Filters'}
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
            {isAr ? 'مسح الكل' : 'Clear All'}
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
            {isAr ? 'بحث' : 'Search'}
          </Typography>
          <DebouncedInput
            fullWidth
            placeholder={isAr ? 'ابحث في الحالات...' : 'Search cases…'}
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
            {isAr ? 'الحالة' : 'Status'}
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
              <TextField
                {...params}
                placeholder={isAr ? 'جميع الحالات' : 'All Statuses'}
                sx={makeFieldSx(!!filters.status)}
              />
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
            {isAr ? 'نوع الحالة' : 'Case Type'}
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
              <TextField
                {...params}
                placeholder={isAr ? 'جميع الأنواع' : 'All Types'}
                sx={makeFieldSx(!!filters.caseTypeId)}
              />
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
            {isAr ? 'من تاريخ' : 'From Date'}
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
            {isAr ? 'إلى تاريخ' : 'To Date'}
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
              label={`${isAr ? 'بحث' : 'Search'}: "${filters.searchTerm}"`}
              onDelete={() => onFiltersChange({ ...filters, searchTerm: '' })}
              color='primary'
              variant='outlined'
              sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
            />
          )}
          {filters.status && (
            <Chip
              size='small'
              label={`${isAr ? 'الحالة' : 'Status'}: ${STATUS_OPTIONS.find(o => o.value === filters.status)?.label}`}
              onDelete={() => onFiltersChange({ ...filters, status: '' })}
              color='primary'
              variant='outlined'
              sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
            />
          )}
          {filters.caseTypeId && (
            <Chip
              size='small'
              label={`${isAr ? 'النوع' : 'Type'}: ${CASE_TYPE_OPTIONS.find(o => o.value === filters.caseTypeId)?.label}`}
              onDelete={() => onFiltersChange({ ...filters, caseTypeId: '' })}
              color='primary'
              variant='outlined'
              sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
            />
          )}
          {filters.from && (
            <Chip
              size='small'
              label={`${isAr ? 'من' : 'From'}: ${filters.from}`}
              onDelete={() => onFiltersChange({ ...filters, from: '' })}
              color='primary'
              variant='outlined'
              sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
            />
          )}
          {filters.to && (
            <Chip
              size='small'
              label={`${isAr ? 'إلى' : 'To'}: ${filters.to}`}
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
