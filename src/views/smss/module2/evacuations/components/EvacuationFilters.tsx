'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { Box, TextField, Button, IconButton, Typography, Chip, Autocomplete, InputAdornment } from '@mui/material'
import { useEvacuationTranslations } from '@/hooks/useEvacuationTranslations'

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
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange

  useEffect(() => {
    setValue(initialValue)
  }, [initialValue])

  useEffect(() => {
    if (!isMounted.current) {
      isMounted.current = true
      return
    }
    const timer = setTimeout(() => onChangeRef.current(value), debounce)
    return () => clearTimeout(timer)
  }, [value, debounce])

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

export interface EvacuationFilters {
  search: string
  status: string
  type: string
  from: string
  to: string
}

interface EvacuationFiltersProps {
  filters: EvacuationFilters
  onFiltersChange: (filters: EvacuationFilters) => void
  onClearFilters: () => void
}

const EvacuationFiltersPanel = ({ filters, onFiltersChange, onClearFilters }: EvacuationFiltersProps) => {
  const t = useEvacuationTranslations()

  // ── Hydration guard ───────────────────────────────────────────────────────
  // activeCount depends on filters which is seeded from URL on client only.
  // Render the count chip only after mount to avoid SSR/client mismatch.
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    setMounted(true)
  }, [])

  const STATUS_OPTIONS = [
    { value: '', label: t.filter.allStatuses },
    { value: '0', label: t.status.planned },
    { value: '1', label: t.status.inProgress },
    { value: '2', label: t.status.completed },
    { value: '3', label: t.status.cancelled }
  ]

  const TYPE_OPTIONS = [
    { value: '', label: t.filter.allTypes },
    { value: '0', label: t.type.drill },
    { value: '1', label: t.type.actual }
  ]

  const selectedStatus = STATUS_OPTIONS.find(o => o.value === filters.status) ?? STATUS_OPTIONS[0]
  const selectedType = TYPE_OPTIONS.find(o => o.value === filters.type) ?? TYPE_OPTIONS[0]

  const activeCount =
    (filters.search ? 1 : 0) +
    (filters.status ? 1 : 0) +
    (filters.type ? 1 : 0) +
    (filters.from ? 1 : 0) +
    (filters.to ? 1 : 0)

  const hasActive = activeCount > 0

  const handleSearchChange = useCallback(
    (v: string) => onFiltersChange({ ...filters, search: v }),
    [filters, onFiltersChange]
  )
  const handleSearchClear = useCallback(() => onFiltersChange({ ...filters, search: '' }), [filters, onFiltersChange])
  const handleStatusChange = useCallback(
    (_: unknown, v: { value: string; label: string } | null) => onFiltersChange({ ...filters, status: v?.value ?? '' }),
    [filters, onFiltersChange]
  )
  const handleTypeChange = useCallback(
    (_: unknown, v: { value: string; label: string } | null) => onFiltersChange({ ...filters, type: v?.value ?? '' }),
    [filters, onFiltersChange]
  )
  const handleFromChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => onFiltersChange({ ...filters, from: e.target.value }),
    [filters, onFiltersChange]
  )
  const handleToChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => onFiltersChange({ ...filters, to: e.target.value }),
    [filters, onFiltersChange]
  )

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
          {mounted && activeCount > 0 && (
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
            value={filters.search}
            onChange={handleSearchChange}
            InputProps={{
              startAdornment: (
                <InputAdornment position='start'>
                  <i className='ri-search-line' style={{ fontSize: 15, opacity: 0.45 }} />
                </InputAdornment>
              ),
              endAdornment: filters.search ? (
                <InputAdornment position='end'>
                  <IconButton size='small' onClick={handleSearchClear} edge='end' sx={{ p: 0.25 }}>
                    <i className='ri-close-line' style={{ fontSize: 14 }} />
                  </IconButton>
                </InputAdornment>
              ) : undefined
            }}
            sx={makeFieldSx(!!filters.search)}
          />
        </Box>

        {/* Status */}
        <Box sx={{ flex: '0 0 auto', minWidth: 140 }}>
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
            onChange={handleStatusChange}
            disableClearable
            renderInput={params => (
              <TextField {...params} placeholder={t.filter.allStatuses} sx={makeFieldSx(!!filters.status)} />
            )}
          />
        </Box>

        {/* Type */}
        <Box sx={{ flex: '0 0 auto', minWidth: 130 }}>
          <Typography
            variant='caption'
            fontWeight={600}
            color='text.secondary'
            sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}
          >
            {t.filter.type}
          </Typography>
          <Autocomplete
            size='small'
            options={TYPE_OPTIONS}
            getOptionLabel={o => o.label}
            isOptionEqualToValue={(o, v) => o.value === v.value}
            value={selectedType}
            onChange={handleTypeChange}
            disableClearable
            renderInput={params => (
              <TextField {...params} placeholder={t.filter.allTypes} sx={makeFieldSx(!!filters.type)} />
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
            onChange={handleFromChange}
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
            onChange={handleToChange}
            slotProps={{ inputLabel: { shrink: true } }}
            sx={makeFieldSx(!!filters.to)}
          />
        </Box>
      </Box>

      {/* Active filter chips — only after mount to avoid hydration mismatch */}
      {mounted && activeCount > 0 && (
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', px: 2.5, pb: 1.5, pt: 0 }}>
          {filters.search && (
            <Chip
              size='small'
              label={`${t.filter.chips.search}: "${filters.search}"`}
              onDelete={handleSearchClear}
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
          {filters.type && (
            <Chip
              size='small'
              label={`${t.filter.chips.type}: ${TYPE_OPTIONS.find(o => o.value === filters.type)?.label}`}
              onDelete={() => onFiltersChange({ ...filters, type: '' })}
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

export default EvacuationFiltersPanel
