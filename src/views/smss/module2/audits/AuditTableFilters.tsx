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
  alpha,
  useTheme
} from '@mui/material'

import { format } from 'date-fns'

import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { useAuditTranslations } from '@/hooks/useAuditTranslations'
import type { AuditType } from '@/services/operations-safety-services/audits/types'

import { useDebouncedEffect } from './hooks/useStableEffect'
import { getAuditStatusFilterOptions } from './utils/auditStatus'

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
  debounce = 500,
  ...props
}: {
  value: string | number
  onChange: (value: string | number) => void
  debounce?: number
} & React.ComponentProps<typeof TextField>) => {
  const [value, setValue] = useState(initialValue)

  const stableId = useMemo(() => {
    return props.id || `debounced-input-${props.placeholder?.replace(/\s+/g, '-').toLowerCase() || 'input'}`
  }, [props.id, props.placeholder])

  useEffect(() => {
    setValue(initialValue)
  }, [initialValue])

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
      inputProps={{ ...props.inputProps, suppressHydrationWarning: true }}
    />
  )
}

interface AuditTableFiltersProps {
  showFilters?: boolean
  globalFilter: string
  statusFilter: string
  typeIdFilter: string
  fromDate: string
  toDate: string
  auditTypes: AuditType[]
  langValue: string
  onGlobalFilterChange: (value: string) => void
  onStatusFilterChange: (value: string) => void
  onTypeFilterChange: (value: string) => void
  onFromDateChange: (value: string) => void
  onToDateChange: (value: string) => void
  onClearFilters: () => void
}

const AuditTableFilters = ({
  showFilters,
  globalFilter,
  statusFilter,
  typeIdFilter,
  fromDate,
  toDate,
  auditTypes,
  langValue,
  onGlobalFilterChange,
  onStatusFilterChange,
  onTypeFilterChange,
  onFromDateChange,
  onToDateChange,
  onClearFilters
}: AuditTableFiltersProps) => {
  const theme = useTheme()
  const t = useAuditTranslations()
  const isAr = langValue === 'ar'

  const hasActiveFilters = !!(statusFilter || typeIdFilter || fromDate || toDate || globalFilter)

  const activeFilterCount =
    (statusFilter !== '' ? 1 : 0) +
    (typeIdFilter !== '' ? 1 : 0) +
    (fromDate !== '' ? 1 : 0) +
    (toDate !== '' ? 1 : 0) +
    (globalFilter ? 1 : 0)

  const STATUS_OPTIONS = getAuditStatusFilterOptions(
    t?.enums?.status as Record<string, string> | undefined,
    t?.table?.filter?.allStatuses || 'All Statuses'
  )

  const TYPE_OPTIONS = [
    { value: '', label: t?.table?.filter?.allTypes || 'All Types' },
    ...(Array.isArray(auditTypes) ? auditTypes.map(type => ({
      value: String(type.id),
      label: isAr ? (type.nameAr || type.name) : type.name
    })) : [])
  ]

  const selectedStatus = STATUS_OPTIONS.find(o => o.value === statusFilter) ?? STATUS_OPTIONS[0]
  const selectedType = TYPE_OPTIONS.find(o => o.value === typeIdFilter) ?? TYPE_OPTIONS[0]

  return (
    <Box
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: '16px',
        bgcolor: 'background.paper',
        overflow: 'hidden',
        boxShadow: `0 2px 12px ${alpha(theme.palette.common.black, 0.04)}`
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 4,
          py: 2,
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: alpha(theme.palette.action.hover, 0.4)
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 28,
            height: 28,
            borderRadius: '8px',
            bgcolor: alpha(theme.palette.primary.main, 0.1),
            color: 'primary.main'
          }}>
            <i className='ri-filter-3-line' style={{ fontSize: 16 }} />
          </Box>
          <Typography variant='body2' fontWeight={700} color='text.primary'>
            {t?.table?.filters || 'Filters'}
          </Typography>
          {activeFilterCount > 0 && (
            <Chip
              label={activeFilterCount}
              size='small'
              color='primary'
              sx={{
                height: 20,
                fontSize: '0.75rem',
                fontWeight: 700,
                '& .MuiChip-label': { px: 1 }
              }}
            />
          )}
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {hasActiveFilters && (
            <Button
              size='small'
              variant='outlined'
              color='error'
              onClick={onClearFilters}
              startIcon={<i className='ri-delete-bin-line' />}
              sx={{ borderRadius: '8px', fontWeight: 600 }}
              suppressHydrationWarning
            >
              {t?.table?.filter?.clearAll || 'Clear All'}
            </Button>
          )}
        </Box>
      </Box>

      {showFilters && (
        <Box sx={{
          display: 'flex',
          gap: 2.5,
          alignItems: 'center',
          px: 4,
          py: 4,
          flexWrap: 'wrap'
        }}>
          {/* Search Input - Reduced width and fixed */}
          <Box sx={{ flex: '0 0 280px' }}>
            <Typography variant='caption' fontWeight={700} color='text.secondary' sx={{ display: 'block', mb: 1, ml: 0.5 }}>
              {t?.table?.search || 'Search'}
            </Typography>
            <DebouncedInput
              fullWidth
              placeholder={t?.table?.filter?.searchLabel || 'Search audits…'}
              value={globalFilter}
              onChange={(value) => onGlobalFilterChange(String(value))}
              InputProps={{
                startAdornment: (<InputAdornment position='start'><i className='ri-search-line' style={{ fontSize: 18, opacity: 0.5 }} /></InputAdornment>),
                endAdornment: globalFilter ? (<InputAdornment position='end'><IconButton size='small' onClick={() => onGlobalFilterChange('')} edge='end' sx={{ p: 0.5 }}><i className='ri-close-line' style={{ fontSize: 16 }} /></IconButton></InputAdornment>) : undefined
              }}
              sx={makeFieldSx(!!globalFilter)}
            />
          </Box>

          {/* Status Dropdown */}
          <Box sx={{ flex: '0 0 160px' }}>
            <Typography variant='caption' fontWeight={700} color='text.secondary' sx={{ display: 'block', mb: 1, ml: 0.5 }}>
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
              id='audit-status-filter-autocomplete'
              suppressHydrationWarning
              renderInput={params => (
                <TextField
                  {...params}
                  sx={makeFieldSx(statusFilter !== '')}
                  inputProps={{ ...params.inputProps, suppressHydrationWarning: true }}
                />
              )}
            />
          </Box>

          {/* Type Dropdown */}
          <Box sx={{ flex: '0 0 180px' }}>
            <Typography variant='caption' fontWeight={700} color='text.secondary' sx={{ display: 'block', mb: 1, ml: 0.5 }}>
              {t?.table?.filter?.type || 'Type'}
            </Typography>
            <Autocomplete
              size='small'
              options={TYPE_OPTIONS}
              getOptionLabel={o => o.label}
              isOptionEqualToValue={(o, v) => o.value === v.value}
              value={selectedType}
              onChange={(_, v) => onTypeFilterChange(v?.value ?? '')}
              disableClearable
              id='audit-type-filter-autocomplete'
              suppressHydrationWarning
              renderInput={params => (
                <TextField
                  {...params}
                  sx={makeFieldSx(typeIdFilter !== '')}
                  inputProps={{ ...params.inputProps, suppressHydrationWarning: true }}
                />
              )}
            />
          </Box>

          {/* From Date Picker */}
          <Box sx={{ flex: '0 0 160px' }}>
            <Typography variant='caption' fontWeight={700} color='text.secondary' sx={{ display: 'block', mb: 1, ml: 0.5 }}>
              {t?.table?.filter?.fromDate || 'From Date'}
            </Typography>
            <AppReactDatepicker
              selected={fromDate ? new Date(fromDate) : null}
              onChange={(date: Date | null) => onFromDateChange(date ? format(date, 'yyyy-MM-dd') : '')}
              placeholderText={t?.table?.filter?.fromDate || 'From Date'}
              customInput={
                <TextField
                  fullWidth
                  size='small'
                  autoComplete='off'
                  suppressHydrationWarning
                  inputProps={{ suppressHydrationWarning: true }}
                  sx={makeFieldSx(fromDate !== '')}
                />
              }
            />
          </Box>

          {/* To Date Picker */}
          <Box sx={{ flex: '0 0 160px' }}>
            <Typography variant='caption' fontWeight={700} color='text.secondary' sx={{ display: 'block', mb: 1, ml: 0.5 }}>
              {t?.table?.filter?.toDate || 'To Date'}
            </Typography>
            <AppReactDatepicker
              selected={toDate ? new Date(toDate) : null}
              onChange={(date: Date | null) => onToDateChange(date ? format(date, 'yyyy-MM-dd') : '')}
              placeholderText={t?.table?.filter?.toDate || 'To Date'}
              customInput={
                <TextField
                  fullWidth
                  size='small'
                  autoComplete='off'
                  suppressHydrationWarning
                  inputProps={{ suppressHydrationWarning: true }}
                  sx={makeFieldSx(toDate !== '')}
                />
              }
            />
          </Box>
        </Box>
      )}
    </Box>
  )
}

export default AuditTableFilters
