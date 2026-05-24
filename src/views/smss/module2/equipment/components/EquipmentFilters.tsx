'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { Box, TextField, Button, IconButton, Typography, Chip, Autocomplete, InputAdornment } from '@mui/material'
import type { EquipmentTypeDTO } from '@/types/equipment'
import { useEquipmentTranslations } from '@/hooks/useEquipmentTranslations'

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
      id='equipment-search'
      {...props}
      value={value}
      onChange={e => setValue(e.target.value)}
      size='small'
    />
  )
}

export interface EquipmentFiltersState {
  searchTerm: string
  status: string
  typeId: string
}

interface EquipmentFiltersProps {
  filters: EquipmentFiltersState
  types: EquipmentTypeDTO[]
  langValue: string
  onFiltersChange: (filters: EquipmentFiltersState) => void
  onClearFilters: () => void
}

const EquipmentFilters = ({ filters, types, langValue, onFiltersChange, onClearFilters }: EquipmentFiltersProps) => {
  const t = useEquipmentTranslations()
  const isAr = langValue === 'ar'

  const STATUS_OPTIONS = [
    { value: '', label: t?.filter?.allStatuses ?? 'All Statuses' },
    { value: '0', label: t?.status?.ready ?? 'Ready' },
    { value: '1', label: t?.status?.needsMaintenance ?? 'Needs Maintenance' },
    { value: '2', label: t?.status?.outOfService ?? 'Out of Service' }
  ]

  const TYPE_OPTIONS = [
    { value: '', label: t?.filter?.allTypes ?? 'All Types' },
    ...types.map(type => ({
      value: type.id,
      label: isAr ? type.nameAr : type.name
    }))
  ]

  const selectedStatus = STATUS_OPTIONS.find(o => o.value === filters.status) ?? STATUS_OPTIONS[0]
  const selectedType = TYPE_OPTIONS.find(o => o.value === filters.typeId) ?? TYPE_OPTIONS[0]

  const activeCount = (filters.searchTerm ? 1 : 0) + (filters.status ? 1 : 0) + (filters.typeId ? 1 : 0)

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
  const handleTypeChange = useCallback(
    (_: unknown, v: { value: string; label: string } | null) => onFiltersChange({ ...filters, typeId: v?.value ?? '' }),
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
            {t?.filter?.search ?? 'Search'}
          </Typography>
          <DebouncedInput
            fullWidth
            placeholder={t?.filter?.searchPlaceholder ?? 'Search equipment...'}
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

        {/* Status */}
        <Box sx={{ flex: '0 0 auto', minWidth: 160 }}>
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
                id='equipment-status'
                placeholder={t?.filter?.allStatuses ?? 'All Statuses'}
                sx={makeFieldSx(!!filters.status)}
              />
            )}
          />
        </Box>

        {/* Type */}
        <Box sx={{ flex: '0 0 auto', minWidth: 160 }}>
          <Typography
            variant='caption'
            fontWeight={600}
            color='text.secondary'
            sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}
          >
            {t?.filter?.type ?? 'Equipment Type'}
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
              <TextField
                {...params}
                id='equipment-type'
                placeholder={t?.filter?.allTypes ?? 'All Types'}
                sx={makeFieldSx(!!filters.typeId)}
              />
            )}
          />
        </Box>
      </Box>

      {/* Active filter chips */}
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
          {filters.typeId && (
            <Chip
              size='small'
              label={`${t?.filter?.chips?.type ?? 'Type'}: ${TYPE_OPTIONS.find(o => o.value === filters.typeId)?.label}`}
              onDelete={() => onFiltersChange({ ...filters, typeId: '' })}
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

export default EquipmentFilters
