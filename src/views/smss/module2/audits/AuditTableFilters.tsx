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
import { useAuditTranslations } from '@/hooks/useAuditTranslations'
import type { UserType } from '@/services/operations-safety-services/audits/types'
import { useDebouncedEffect } from './hooks/useStableEffect'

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
    />
  )
}

interface AuditTableFiltersProps {
  showFilters?: boolean
  globalFilter: string
  statusFilter: string
  auditorIdFilter: string
  fromDate: string
  toDate: string
  auditors: UserType[]
  langValue: string
  onGlobalFilterChange: (value: string) => void
  onStatusFilterChange: (value: string) => void
  onAuditorFilterChange: (value: string) => void
  onFromDateChange: (value: string) => void
  onToDateChange: (value: string) => void
  onClearFilters: () => void
}

const AuditTableFilters = ({
  showFilters,
  globalFilter,
  statusFilter,
  auditorIdFilter,
  fromDate,
  toDate,
  auditors,
  langValue,
  onGlobalFilterChange,
  onStatusFilterChange,
  onAuditorFilterChange,
  onFromDateChange,
  onToDateChange,
  onClearFilters
}: AuditTableFiltersProps) => {
  const t = useAuditTranslations()
  const hasActiveFilters = !!(statusFilter || auditorIdFilter || fromDate || toDate || globalFilter)
  const activeFilterCount = 
    (statusFilter !== '' ? 1 : 0) + 
    (auditorIdFilter !== '' ? 1 : 0) + 
    (fromDate !== '' ? 1 : 0) + 
    (toDate !== '' ? 1 : 0) + 
    (globalFilter ? 1 : 0)

  const STATUS_OPTIONS = [
    { value: '', label: t?.table?.filter?.allStatuses || 'All Statuses' },
    { value: '1', label: t?.enums?.status?.['1'] || 'Draft' },
    { value: '2', label: t?.enums?.status?.['2'] || 'Scheduled' },
    { value: '3', label: t?.enums?.status?.['3'] || 'In Progress' },
    { value: '5', label: t?.enums?.status?.['5'] || 'Closed' }
  ]

  const AUDITOR_OPTIONS = [
    { value: '', label: t?.table?.filter?.allAuditors || 'All Auditors' },
    ...(Array.isArray(auditors) ? auditors.map(aud => ({ 
      value: aud.id, 
      label: langValue === 'ar' ? aud.fullNameAr : aud.fullName 
    })) : [])
  ]

  const selectedStatus = STATUS_OPTIONS.find(o => o.value === statusFilter) ?? STATUS_OPTIONS[0]
  const selectedAuditor = AUDITOR_OPTIONS.find(o => o.value === auditorIdFilter) ?? AUDITOR_OPTIONS[0]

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
          <Typography variant='caption' fontWeight={700} color='text.secondary' sx={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>
            {t?.table?.filters || 'Filters'}
          </Typography>
          {activeFilterCount > 0 && (
            <Chip label={activeFilterCount} size='small' color='primary' sx={{ height: 18, fontSize: '0.7rem', fontWeight: 700, '& .MuiChip-label': { px: 0.75 } }} />
          )}
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {hasActiveFilters && (
            <Button size='small' variant='text' onClick={onClearFilters} sx={{ fontSize: '0.75rem', color: 'error.main', py: 0.25, px: 1, minWidth: 0, borderRadius: '6px', '&:hover': { bgcolor: 'error.lighter' } }}>
              {t?.table?.filter?.clearAll || 'Clear All'}
            </Button>
          )}
        </Box>
      </Box>

      {showFilters && (
        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-end', px: 2.5, py: 2, flexWrap: 'wrap' }}>
          <Box sx={{ flex: '1 1 180px' }}>
            <Typography variant='caption' fontWeight={600} color='text.secondary' sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}>
              {t?.table?.search || 'Search'}
            </Typography>
            <DebouncedInput
              fullWidth
              placeholder={t?.table?.filter?.searchLabel || 'Search audits…'}
              value={globalFilter}
              onChange={(value) => onGlobalFilterChange(String(value))}
              InputProps={{
                startAdornment: (<InputAdornment position='start'><i className='ri-search-line' style={{ fontSize: 15, opacity: 0.45 }} /></InputAdornment>),
                endAdornment: globalFilter ? (<InputAdornment position='end'><IconButton size='small' onClick={() => onGlobalFilterChange('')} edge='end' sx={{ p: 0.25 }}><i className='ri-close-line' style={{ fontSize: 14 }} /></IconButton></InputAdornment>) : undefined
              }}
              sx={makeFieldSx(!!globalFilter)}
            />
          </Box>

          <Box sx={{ flex: '0 0 auto', minWidth: 120 }}>
            <Typography variant='caption' fontWeight={600} color='text.secondary' sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}>
              {t?.table?.filter?.status || 'Status'}
            </Typography>
            <Autocomplete
              size='small'
              options={STATUS_OPTIONS}
              getOptionLabel={o => o.label}
              value={selectedStatus}
              onChange={(_, v) => onStatusFilterChange(v?.value ?? '')}
              disableClearable
              renderInput={params => <TextField {...params} sx={makeFieldSx(statusFilter !== '')} />}
            />
          </Box>

          <Box sx={{ flex: '0 0 auto', minWidth: 130 }}>
            <Typography variant='caption' fontWeight={600} color='text.secondary' sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}>
              {t?.table?.filter?.auditor || 'Auditor'}
            </Typography>
            <Autocomplete
              size='small'
              options={AUDITOR_OPTIONS}
              getOptionLabel={o => o.label}
              value={selectedAuditor}
              onChange={(_, v) => onAuditorFilterChange(v?.value ?? '')}
              disableClearable
              renderInput={params => <TextField {...params} sx={makeFieldSx(auditorIdFilter !== '')} />}
            />
          </Box>

          <Box sx={{ flex: '0 0 auto', minWidth: 120 }}>
            <Typography variant='caption' fontWeight={600} color='text.secondary' sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}>
              {t?.table?.filter?.fromDate || 'From Date'}
            </Typography>
            <TextField
              size='small'
              type='date'
              value={fromDate}
              onChange={e => onFromDateChange(e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
              sx={makeFieldSx(fromDate !== '')}
            />
          </Box>

          <Box sx={{ flex: '0 0 auto', minWidth: 120 }}>
            <Typography variant='caption' fontWeight={600} color='text.secondary' sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}>
              {t?.table?.filter?.toDate || 'To Date'}
            </Typography>
            <TextField
              size='small'
              type='date'
              value={toDate}
              onChange={e => onToDateChange(e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
              sx={makeFieldSx(toDate !== '')}
            />
          </Box>
        </Box>
      )}
    </Box>
  )
}

export default AuditTableFilters
