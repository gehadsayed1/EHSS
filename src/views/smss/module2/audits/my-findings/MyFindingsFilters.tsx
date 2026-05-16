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

import { useAuditTranslations } from '@/hooks/useAuditTranslations'
import { useDebouncedEffect } from '../hooks/useStableEffect'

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

interface MyFindingsFiltersProps {
  searchTerm: string
  statusFilter: string
  onSearchChange: (value: string) => void
  onStatusChange: (value: string) => void
  onClearFilters: () => void
  showFilters: boolean
}

const MyFindingsFilters = ({
  searchTerm,
  statusFilter,
  onSearchChange,
  onStatusChange,
  onClearFilters,
  showFilters
}: MyFindingsFiltersProps) => {
  const theme = useTheme()
  const t = useAuditTranslations()

  const hasActiveFilters = !!(statusFilter || searchTerm)

  const STATUS_OPTIONS = [
    { value: '', label: t?.table?.filter?.allStatuses || 'All Statuses' },
    { value: '1', label: t?.findings?.status?.open || 'Open' },
    { value: '2', label: t?.findings?.status?.inProgress || 'In Progress' },
    { value: '3', label: t?.findings?.status?.pendingApproval || 'Pending Approval' },
    { value: '4', label: t?.findings?.status?.approved || 'Approved' },
    { value: '5', label: t?.findings?.status?.rejected || 'Rejected' }
  ]

  const selectedStatus = STATUS_OPTIONS.find(o => o.value === statusFilter) ?? STATUS_OPTIONS[0]

  return (
    <Box
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: '16px',
        bgcolor: 'background.paper',
        overflow: 'hidden',
        boxShadow: `0 2px 12px ${alpha(theme.palette.common.black, 0.04)}`,
        mb: 6
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 4,
          py: 2,
          borderBottom: showFilters ? '1px solid' : 'none',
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
          {/* Search Input */}
          <Box sx={{ flex: '0 0 320px' }}>
            <Typography variant='caption' fontWeight={700} color='text.secondary' sx={{ display: 'block', mb: 1, ml: 0.5 }}>
              {t?.table?.search || 'Search'}
            </Typography>
            <DebouncedInput
              fullWidth
              placeholder={t?.findings?.searchPlaceholder || 'Search findings by description or recommendation…'}
              value={searchTerm}
              onChange={(value) => onSearchChange(String(value))}
              InputProps={{
                startAdornment: (<InputAdornment position='start'><i className='ri-search-line' style={{ fontSize: 18, opacity: 0.5 }} /></InputAdornment>),
                endAdornment: searchTerm ? (<InputAdornment position='end'><IconButton size='small' onClick={() => onSearchChange('')} edge='end' sx={{ p: 0.5 }}><i className='ri-close-line' style={{ fontSize: 16 }} /></IconButton></InputAdornment>) : undefined
              }}
              sx={makeFieldSx(!!searchTerm)}
            />
          </Box>

          {/* Status Dropdown */}
          <Box sx={{ flex: '0 0 200px' }}>
            <Typography variant='caption' fontWeight={700} color='text.secondary' sx={{ display: 'block', mb: 1, ml: 0.5 }}>
              {t?.table?.filter?.status || 'Status'}
            </Typography>
            <Autocomplete
              size='small'
              options={STATUS_OPTIONS}
              getOptionLabel={o => o.label}
              value={selectedStatus}
              onChange={(_, v) => onStatusChange(v?.value ?? '')}
              disableClearable
              renderInput={params => <TextField {...params} sx={makeFieldSx(statusFilter !== '')} />}
            />
          </Box>
        </Box>
      )}
    </Box>
  )
}

export default MyFindingsFilters
