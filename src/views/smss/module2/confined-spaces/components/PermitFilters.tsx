'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Box, TextField, Button, IconButton, Typography, Chip, Autocomplete, InputAdornment } from '@mui/material'
import { useConfinedSpaceTranslations } from '@/hooks/useConfinedSpaceTranslations'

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
    />
  )
}

export interface PermitFilters {
  searchTerm: string
  status: string
  from: string
  to: string
}

interface PermitFiltersProps {
  filters: PermitFilters
  onFiltersChange: (filters: PermitFilters) => void
  onClearFilters: () => void
}

const STATUS_OPTIONS = [
  { value: '', label: '' },
  { value: '0', label: '' },
  { value: '1', label: '' },
  { value: '2', label: '' },
  { value: '3', label: '' },
  { value: '4', label: '' },
  { value: '5', label: '' },
  { value: '6', label: '' },
  { value: '7', label: '' }
]

const PermitFiltersComponent = ({ filters, onFiltersChange, onClearFilters }: PermitFiltersProps) => {
  const t = useConfinedSpaceTranslations()

  STATUS_OPTIONS[0].label = t?.filter?.allStatuses ?? 'All Statuses'
  STATUS_OPTIONS[1].label = t?.status?.draft ?? 'Draft'
  STATUS_OPTIONS[2].label = t?.status?.pendingApproval ?? 'Pending Approval'
  STATUS_OPTIONS[3].label = t?.status?.revisionRequired ?? 'Revision Required'
  STATUS_OPTIONS[4].label = t?.status?.approved ?? 'Approved'
  STATUS_OPTIONS[5].label = t?.status?.readyToStart ?? 'Ready To Start'
  STATUS_OPTIONS[6].label = t?.status?.inProgress ?? 'In Progress'
  STATUS_OPTIONS[7].label = t?.status?.completed ?? 'Completed'
  STATUS_OPTIONS[8].label = t?.status?.closed ?? 'Closed'

  const selectedStatus = STATUS_OPTIONS.find(o => o.value === filters.status) ?? STATUS_OPTIONS[0]

  const activeCount =
    (filters.searchTerm ? 1 : 0) +
    (filters.status ? 1 : 0) +
    (filters.from ? 1 : 0) +
    (filters.to ? 1 : 0)

  const hasActive = activeCount > 0

  const handleSearchChange = useCallback(
    (v: string) => onFiltersChange({ ...filters, searchTerm: v }),
    [filters, onFiltersChange]
  )
  const handleSearchClear = useCallback(
    () => onFiltersChange({ ...filters, searchTerm: '' }),
    [filters, onFiltersChange]
  )
  const handleStatusChange = useCallback(
    (_: unknown, v: { value: string; label: string } | null) => onFiltersChange({ ...filters, status: v?.value ?? '' }),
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
            {t?.filter?.label ?? 'Filters'}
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
            {t?.filter?.clearAll ?? 'Clear All'}
          </Button>
        )}
      </Box>

      <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-end', flexWrap: 'wrap', px: 2.5, py: 2 }}>
        <Box sx={{ flex: '1 1 180px', minWidth: 160 }}>
          <Typography
            variant='caption'
            fontWeight={600}
            color='text.secondary'
            sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}
          >
            {t?.filter?.search ?? 'Search'}
          </Typography>
          <DebouncedInput
            id='cs-search'
            fullWidth
            placeholder={t?.filter?.searchPlaceholder ?? 'Search permits...'}
            value={filters.searchTerm}
            onChange={handleSearchChange}
            InputProps={{
              startAdornment: (
                <InputAdornment position='start'>
                  <i className='ri-search-line' style={{ fontSize: 15, opacity: 0.45 }} />
                </InputAdornment>
              ),
              endAdornment: filters.searchTerm ? (
                <InputAdornment position='end'>
                  <IconButton size='small' onClick={handleSearchClear} edge='end' sx={{ p: 0.25 }}>
                    <i className='ri-close-line' style={{ fontSize: 14 }} />
                  </IconButton>
                </InputAdornment>
              ) : undefined
            }}
            sx={makeFieldSx(!!filters.searchTerm)}
          />
        </Box>

        <Box sx={{ flex: '0 0 auto', minWidth: 130 }}>
          <Typography
            variant='caption'
            fontWeight={600}
            color='text.secondary'
            sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}
          >
            {t?.filter?.status ?? 'Status'}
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
              <TextField
                {...params}
                id='cs-status'
                placeholder={t?.filter?.allStatuses ?? 'All Statuses'}
                sx={makeFieldSx(!!filters.status)}
              />
            )}
          />
        </Box>

        <Box sx={{ flex: '0 0 auto', minWidth: 130 }}>
          <Typography
            variant='caption'
            fontWeight={600}
            color='text.secondary'
            sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}
          >
            {t?.filter?.fromDate ?? 'From Date'}
          </Typography>
          <TextField
            id='cs-from-date'
            size='small'
            type='date'
            value={filters.from}
            onChange={handleFromChange}
            slotProps={{ inputLabel: { shrink: true } }}
            sx={makeFieldSx(!!filters.from)}
          />
        </Box>

        <Box sx={{ flex: '0 0 auto', minWidth: 130 }}>
          <Typography
            variant='caption'
            fontWeight={600}
            color='text.secondary'
            sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}
          >
            {t?.filter?.toDate ?? 'To Date'}
          </Typography>
          <TextField
            id='cs-to-date'
            size='small'
            type='date'
            value={filters.to}
            onChange={handleToChange}
            slotProps={{ inputLabel: { shrink: true } }}
            sx={makeFieldSx(!!filters.to)}
          />
        </Box>
      </Box>

      {activeCount > 0 && (
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', px: 2.5, pb: 1.5, pt: 0 }}>
          {filters.searchTerm && (
            <Chip
              size='small'
              label={`${t?.filter?.chips?.search ?? 'Search'}: "${filters.searchTerm}"`}
              onDelete={handleSearchClear}
              color='primary'
              variant='outlined'
              sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
            />
          )}
          {filters.status && (
            <Chip
              size='small'
              label={`${t?.filter?.chips?.status ?? 'Status'}: ${STATUS_OPTIONS.find(o => o.value === filters.status)?.label}`}
              onDelete={() => onFiltersChange({ ...filters, status: '' })}
              color='primary'
              variant='outlined'
              sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
            />
          )}
          {filters.from && (
            <Chip
              size='small'
              label={`${t?.filter?.chips?.from ?? 'From'}: ${filters.from}`}
              onDelete={() => onFiltersChange({ ...filters, from: '' })}
              color='primary'
              variant='outlined'
              sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
            />
          )}
          {filters.to && (
            <Chip
              size='small'
              label={`${t?.filter?.chips?.to ?? 'To'}: ${filters.to}`}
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

export default PermitFiltersComponent
