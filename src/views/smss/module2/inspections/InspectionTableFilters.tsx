'use client'

import { useState, useEffect, useMemo } from 'react'
import { 
  Box, 
  TextField, 
  Button, 
  Tooltip, 
  IconButton, 
  Typography, 
  Chip,
  Autocomplete,
  InputAdornment
} from '@mui/material'
import { useInspectionTranslations } from '@/hooks/useInspectionTranslations'
import { useDictionary } from '@/contexts/DictionaryContext'
import type { UserType } from '@/services/operations-safety-services/inspections'
import { useDebouncedEffect } from './hooks/useStableEffect'

// Shared input height token - matching Risk pattern
const INPUT_HEIGHT = 40

// Shared sx applied to every TextField / Autocomplete renderInput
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

// Stable DebouncedInput component - prevents cascading triggers
const DebouncedInput = ({
  value: initialValue,
  onChange,
  debounce = 500,
  ...props
}: {
  value: string | number
  onChange: (value: string | number) => void
  debounce?: number
} & React.ComponentProps<typeof TextField>) => {
  const [value, setValue] = useState(initialValue)

  // Generate stable ID to prevent hydration mismatches
  const stableId = useMemo(() => {
    return props.id || `debounced-input-${props.placeholder?.replace(/\s+/g, '-').toLowerCase() || 'input'}`
  }, [props.id, props.placeholder])

  // Stable effect for initial value sync
  useEffect(() => {
    setValue(initialValue)
  }, [initialValue])

  // Debounced effect to prevent rapid successive calls
  useDebouncedEffect(() => {
    onChange(value)
  }, [value], debounce)

  return (
    <TextField 
      {...props} 
      value={value} 
      onChange={e => setValue(e.target.value)} 
      size='small'
      id={stableId}
      suppressHydrationWarning
    />
  )
}

interface InspectionTableFiltersProps {
  showFilters?: boolean
  globalFilter: string
  statusFilter: string
  inspectorIdFilter: string
  fromDate: string
  toDate: string
  inspectors: UserType[]
  langValue: string
  
  // Callbacks only - no internal state
  onToggleFilters: () => void
  onGlobalFilterChange: (value: string) => void
  onStatusFilterChange: (value: string) => void
  onInspectorFilterChange: (value: string) => void
  onFromDateChange: (value: string) => void
  onToDateChange: (value: string) => void
  onClearFilters: () => void
}

const InspectionTableFilters = ({
  showFilters,
  globalFilter,
  statusFilter,
  inspectorIdFilter,
  fromDate,
  toDate,
  inspectors,
  langValue,
  onToggleFilters,
  onGlobalFilterChange,
  onStatusFilterChange,
  onInspectorFilterChange,
  onFromDateChange,
  onToDateChange,
  onClearFilters
}: InspectionTableFiltersProps) => {
  const t = useInspectionTranslations()
  const hasActiveFilters = !!(statusFilter || inspectorIdFilter || fromDate || toDate || globalFilter)
  const activeFilterCount = 
    (statusFilter !== '' ? 1 : 0) + 
    (inspectorIdFilter !== '' ? 1 : 0) + 
    (fromDate !== '' ? 1 : 0) + 
    (toDate !== '' ? 1 : 0) + 
    (globalFilter ? 1 : 0)

  const STATUS_OPTIONS = [
    { value: '', label: t?.table?.filter?.allStatuses || 'All Statuses' },
    { value: '1', label: t?.status?.open || 'Open' },
    { value: '4', label: t?.status?.closed || 'Closed' },
    { value: '3', label: t?.status?.pending || 'Pending' },
    { value: '2', label: t?.status?.inProgress || 'In Progress' }
  ]

  const INSPECTOR_OPTIONS = [
    { value: '', label: t?.table?.filter?.allInspectors || 'All Inspectors' },
    ...(Array.isArray(inspectors) ? inspectors.map(ins => ({ 
      value: ins.id, 
      label: langValue === 'ar' ? ins.fullNameAr : ins.fullName 
    })) : [])
  ]

  const selectedStatus = STATUS_OPTIONS.find(o => o.value === statusFilter) ?? STATUS_OPTIONS[0]
  const selectedInspector = INSPECTOR_OPTIONS.find(o => o.value === inspectorIdFilter) ?? INSPECTOR_OPTIONS[0]

  const handleClearAll = () => {
    onGlobalFilterChange('')
    onStatusFilterChange('')
    onInspectorFilterChange('')
    onFromDateChange('')
    onToDateChange('')
  }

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
      {/* Filter header bar */}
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
            {t?.table?.filters || 'Filters'}
          </Typography>
          {activeFilterCount > 0 && (
            <Chip
              label={activeFilterCount}
              size='small'
              color='primary'
              sx={{ height: 18, fontSize: '0.7rem', fontWeight: 700, '& .MuiChip-label': { px: 0.75 } }}
            />
          )}
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {hasActiveFilters && (
            <Button
              size='small'
              variant='text'
              onClick={handleClearAll}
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
              {t?.table?.filter?.clearAll || 'Clear All'}
            </Button>
          )}
          <Tooltip title={t?.common?.refresh || 'Refresh'}>
            <IconButton
              size='small'
              sx={{
                color: 'text.secondary',
                borderRadius: '8px',
                width: 28,
                height: 28,
                '&:hover': { bgcolor: 'action.selected', color: 'primary.main' }
              }}
            >
              <i className='ri-refresh-line' style={{ fontSize: 15 }} />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Filter fields row */}
      {showFilters && (
        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-end', px: 2.5, py: 2 }}>
          {/* Search */}
          <Box sx={{ flex: '1 1 180px', minWidth: 160 }}>
            <Typography
              variant='caption'
              fontWeight={600}
              color='text.secondary'
              sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}
            >
              {t?.table?.search || 'Search'}
            </Typography>
            <DebouncedInput
              fullWidth
              placeholder={t?.table?.filter?.searchLabel || 'Search inspections…'}
              value={globalFilter}
              onChange={(value) => onGlobalFilterChange(String(value))}
              InputProps={{
                startAdornment: (
                  <InputAdornment position='start'>
                    <i className='ri-search-line' style={{ fontSize: 15, opacity: 0.45 }} />
                  </InputAdornment>
                ),
                endAdornment: globalFilter ? (
                  <InputAdornment position='end'>
                    <IconButton size='small' onClick={() => onGlobalFilterChange('')} edge='end' sx={{ p: 0.25 }}>
                      <i className='ri-close-line' style={{ fontSize: 14 }} />
                    </IconButton>
                  </InputAdornment>
                ) : undefined
              }}
              sx={makeFieldSx(!!globalFilter)}
            />
          </Box>

          {/* Status */}
          <Box sx={{ flex: '0 0 auto', minWidth: 120 }}>
            <Typography
              variant='caption'
              fontWeight={600}
              color='text.secondary'
              sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}
            >
              {t?.table?.filter?.status || 'Status'}
            </Typography>
            <Autocomplete
              size='small'
              options={STATUS_OPTIONS}
              getOptionLabel={o => o.label}
              isOptionEqualToValue={(o, v) => o.value === v.value}
              value={selectedStatus}
              onChange={(_, v) => onStatusFilterChange(v?.value ?? '')}
              disableClearable
              id="status-filter-autocomplete"
              suppressHydrationWarning
              renderOption={(props, o) => {
                const { key, ...r } = props
                return (
                  <Box
                    key={key}
                    component='li'
                    {...r}
                    sx={{ flexDirection: 'column', alignItems: 'flex-start !important', py: '6px !important' }}
                  >
                    <Typography variant='body2' fontWeight={500}>
                      {o.label}
                    </Typography>
                  </Box>
                )
              }}
              renderInput={params => (
                <TextField
                  {...params}
                  placeholder={t?.table?.filter?.allStatuses || 'All Statuses'}
                  sx={makeFieldSx(statusFilter !== '')}
                />
              )}
            />
          </Box>

          {/* Inspector */}
          <Box sx={{ flex: '0 0 auto', minWidth: 130 }}>
            <Typography
              variant='caption'
              fontWeight={600}
              color='text.secondary'
              sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}
            >
              {t?.table?.filter?.inspector || 'Inspector'}
            </Typography>
            <Autocomplete
              size='small'
              options={INSPECTOR_OPTIONS}
              getOptionLabel={o => o.label}
              isOptionEqualToValue={(o, v) => o.value === v.value}
              value={selectedInspector}
              onChange={(_, v) => onInspectorFilterChange(v?.value ?? '')}
              disableClearable
              id="inspector-filter-autocomplete"
              suppressHydrationWarning
              renderOption={(props, o) => {
                const { key, ...r } = props
                return (
                  <Box
                    key={key}
                    component='li'
                    {...r}
                    sx={{ flexDirection: 'column', alignItems: 'flex-start !important', py: '6px !important' }}
                  >
                    <Typography variant='body2' fontWeight={500}>
                      {o.label}
                    </Typography>
                  </Box>
                )
              }}
              renderInput={params => (
                <TextField
                  {...params}
                  placeholder={t?.table?.filter?.allInspectors || 'All Inspectors'}
                  sx={makeFieldSx(inspectorIdFilter !== '')}
                />
              )}
            />
          </Box>

          {/* From Date */}
          <Box sx={{ flex: '0 0 auto', minWidth: 120 }}>
            <Typography
              variant='caption'
              fontWeight={600}
              color='text.secondary'
              sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}
            >
              {t?.table?.filter?.fromDate || 'From Date'}
            </Typography>
            <TextField
              size='small'
              type='date'
              value={fromDate}
              onChange={e => onFromDateChange(e.target.value)}
              slotProps={{
                inputLabel: {
                  shrink: true
                }
              }}
              sx={makeFieldSx(fromDate !== '')}
            />
          </Box>

          {/* To Date */}
          <Box sx={{ flex: '0 0 auto', minWidth: 120 }}>
            <Typography
              variant='caption'
              fontWeight={600}
              color='text.secondary'
              sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}
            >
              {t?.table?.filter?.toDate || 'To Date'}
            </Typography>
            <TextField
              size='small'
              type='date'
              value={toDate}
              onChange={e => onToDateChange(e.target.value)}
              slotProps={{
                inputLabel: {
                  shrink: true
                }
              }}
              sx={makeFieldSx(toDate !== '')}
            />
          </Box>
        </Box>
      )}

      {/* Active filter chips */}
      {activeFilterCount > 0 && (
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', px: 2.5, pb: 1.5, pt: 0 }}>
          {globalFilter && (
            <Chip
              size='small'
              label={`${t?.table?.search || 'Search'}: "${globalFilter}"`}
              onDelete={() => onGlobalFilterChange('')}
              color='primary'
              variant='outlined'
              sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
            />
          )}
          {statusFilter !== '' && (
            <Chip
              size='small'
              label={`${t?.table?.filter?.status || 'Status'}: ${STATUS_OPTIONS.find(o => o.value === statusFilter)?.label}`}
              onDelete={() => onStatusFilterChange('')}
              color='primary'
              variant='outlined'
              sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
            />
          )}
          {inspectorIdFilter !== '' && (
            <Chip
              size='small'
              label={`${t?.table?.filter?.inspector || 'Inspector'}: ${INSPECTOR_OPTIONS.find(o => o.value === inspectorIdFilter)?.label}`}
              onDelete={() => onInspectorFilterChange('')}
              color='primary'
              variant='outlined'
              sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
            />
          )}
          {fromDate && (
            <Chip
              size='small'
              label={`${t?.table?.filter?.fromDate || 'From'}: ${fromDate}`}
              onDelete={() => onFromDateChange('')}
              color='primary'
              variant='outlined'
              sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
            />
          )}
          {toDate && (
            <Chip
              size='small'
              label={`${t?.table?.filter?.toDate || 'To'}: ${toDate}`}
              onDelete={() => onToDateChange('')}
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

export default InspectionTableFilters
