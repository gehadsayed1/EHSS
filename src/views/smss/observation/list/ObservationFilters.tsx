'use client'

import { useState, useEffect, useRef } from 'react'

import { Box, TextField, Button, IconButton, Typography, Chip, Autocomplete, InputAdornment } from '@mui/material'

import { useObservationTranslations } from '@/hooks/useObservationTranslations'
import { OBSERVATION_TYPES } from '../constants/observationConstants'
import type { User } from '@/services/usersService'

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

  useEffect(() => { setValue(initialValue) }, [initialValue])

  useEffect(() => {
    if (!isMounted.current) { isMounted.current = true; 

return }

    const timer = setTimeout(() => onChangeRef.current(value), debounce)

    
return () => clearTimeout(timer)
  }, [value, debounce])

  return <TextField {...props} value={value} onChange={e => setValue(e.target.value)} size='small' />
}

export interface ObservationFilters {
  searchTerm: string
  status: string
  type: string
  assignedToId: string
  from: string
  to: string
}

interface Props {
  filters: ObservationFilters
  onFiltersChange: (filters: ObservationFilters) => void
  onClearFilters: () => void
  ssrUsers?: User[]
}

const STATUS_OPTIONS_BASE = [
  { value: '', label: '' },
  { value: '0', label: '' },
  { value: '1', label: '' },
  { value: '2', label: '' },
  { value: '3', label: '' }
]

const ObservationFiltersComponent = ({ filters, onFiltersChange, onClearFilters, ssrUsers = [] }: Props) => {
  const t = useObservationTranslations()

  const isAr = false
  const statusOptions = [...STATUS_OPTIONS_BASE]

  statusOptions[0].label = t?.filter?.allStatuses ?? 'All Statuses'
  statusOptions[1].label = t?.status?.new ?? 'New'
  statusOptions[2].label = t?.status?.inProgress ?? 'In Progress'
  statusOptions[3].label = t?.status?.completed ?? 'Completed'
  statusOptions[4].label = t?.status?.closed ?? 'Closed'

  const typeOptions = [
    { value: '', label: t?.filter?.allTypes ?? 'All Types' },
    ...OBSERVATION_TYPES.map(ot => ({
      value: String(ot.value),
      label: isAr ? ot.labelAr : ot.labelEn
    }))
  ]

  const selectedStatus = statusOptions.find(o => o.value === filters.status) ?? statusOptions[0]
  const selectedType = typeOptions.find(o => o.value === filters.type) ?? typeOptions[0]
  const selectedUser = ssrUsers.find(u => u.id === filters.assignedToId) ?? null

  const activeCount =
    (filters.searchTerm ? 1 : 0) +
    (filters.status ? 1 : 0) +
    (filters.type ? 1 : 0) +
    (filters.assignedToId ? 1 : 0) +
    (filters.from ? 1 : 0) +
    (filters.to ? 1 : 0)

  const hasActive = activeCount > 0

  return (
    <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px', bgcolor: 'background.paper', overflow: 'hidden' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 2.5, py: 1.25, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'action.hover' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <i className='ri-filter-3-line' style={{ fontSize: 15, opacity: 0.6 }} />
          <Typography variant='caption' fontWeight={700} color='text.secondary' sx={{ textTransform: 'uppercase', letterSpacing: 0.6 }}>
            {t?.filter?.label ?? 'Filters'}
          </Typography>
          {activeCount > 0 && (
            <Chip label={activeCount} size='small' color='primary' sx={{ height: 18, fontSize: '0.7rem', fontWeight: 700, '& .MuiChip-label': { px: 0.75 } }} />
          )}
        </Box>
        {hasActive && (
          <Button size='small' variant='text' onClick={onClearFilters} sx={{ fontSize: '0.75rem', color: 'error.main', py: 0.25, px: 1, minWidth: 0, borderRadius: '6px', '&:hover': { bgcolor: 'error.lighter' } }}>
            {t?.filter?.clearAll ?? 'Clear All'}
          </Button>
        )}
      </Box>

      <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-end', flexWrap: 'wrap', px: 2.5, py: 2 }}>
        <Box sx={{ flex: '1 1 180px', minWidth: 160 }}>
          <Typography variant='caption' fontWeight={600} color='text.secondary' sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}>
            {t?.filter?.search ?? 'Search'}
          </Typography>
          <DebouncedInput
            fullWidth
            placeholder={t?.filter?.searchPlaceholder ?? 'Search observations...'}
            value={filters.searchTerm}
            onChange={v => onFiltersChange({ ...filters, searchTerm: v })}
            InputProps={{
              startAdornment: <InputAdornment position='start'><i className='ri-search-line' style={{ fontSize: 15, opacity: 0.45 }} /></InputAdornment>,
              endAdornment: filters.searchTerm ? (
                <InputAdornment position='end'>
                  <IconButton size='small' onClick={() => onFiltersChange({ ...filters, searchTerm: '' })} edge='end' sx={{ p: 0.25 }}>
                    <i className='ri-close-line' style={{ fontSize: 14 }} />
                  </IconButton>
                </InputAdornment>
              ) : undefined
            }}
            sx={makeFieldSx(!!filters.searchTerm)}
          />
        </Box>

        <Box sx={{ flex: '0 0 auto', minWidth: 130 }}>
          <Typography variant='caption' fontWeight={600} color='text.secondary' sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}>
            {t?.filter?.status ?? 'Status'}
          </Typography>
          <Autocomplete
            size='small'
            options={statusOptions}
            getOptionLabel={o => o.label}
            getOptionKey={o => o.value}
            isOptionEqualToValue={(o, v) => o.value === v.value}
            value={selectedStatus}
            onChange={(_, v) => onFiltersChange({ ...filters, status: v?.value ?? '' })}
            disableClearable
            renderInput={params => <TextField {...params} placeholder={t?.filter?.allStatuses ?? 'All Statuses'} sx={makeFieldSx(!!filters.status)} />}
          />
        </Box>

        <Box sx={{ flex: '0 0 auto', minWidth: 130 }}>
          <Typography variant='caption' fontWeight={600} color='text.secondary' sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}>
            {t?.filter?.type ?? 'Type'}
          </Typography>
          <Autocomplete
            size='small'
            options={typeOptions}
            getOptionLabel={o => o.label}
            getOptionKey={o => o.value}
            isOptionEqualToValue={(o, v) => o.value === v.value}
            value={selectedType}
            onChange={(_, v) => onFiltersChange({ ...filters, type: v?.value ?? '' })}
            disableClearable
            renderInput={params => <TextField {...params} placeholder={t?.filter?.allTypes ?? 'All Types'} sx={makeFieldSx(!!filters.type)} />}
          />
        </Box>

        <Box sx={{ flex: '0 0 auto', minWidth: 170 }}>
          <Typography variant='caption' fontWeight={600} color='text.secondary' sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}>
            {t?.filter?.assignedTo ?? 'Assigned To'}
          </Typography>
          <Autocomplete
            size='small'
            options={ssrUsers}
            getOptionLabel={o => (isAr ? (o as any).fullNameAr || o.fullName : o.fullName)}
            getOptionKey={o => o.id}
            isOptionEqualToValue={(o, v) => o.id === v.id}
            value={selectedUser}
            onChange={(_, v) => onFiltersChange({ ...filters, assignedToId: v ? v.id : '' })}
            disableClearable={false}
            renderInput={params => <TextField {...params} placeholder={t?.filter?.allUsers ?? 'All Users'} sx={makeFieldSx(!!filters.assignedToId)} />}
          />
        </Box>

        <Box sx={{ flex: '0 0 auto', minWidth: 130 }}>
          <Typography variant='caption' fontWeight={600} color='text.secondary' sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}>
            {t?.filter?.fromDate ?? 'From Date'}
          </Typography>
          <TextField size='small' type='date' value={filters.from} onChange={e => onFiltersChange({ ...filters, from: e.target.value })} slotProps={{ inputLabel: { shrink: true } }} sx={makeFieldSx(!!filters.from)} />
        </Box>

        <Box sx={{ flex: '0 0 auto', minWidth: 130 }}>
          <Typography variant='caption' fontWeight={600} color='text.secondary' sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}>
            {t?.filter?.toDate ?? 'To Date'}
          </Typography>
          <TextField size='small' type='date' value={filters.to} onChange={e => onFiltersChange({ ...filters, to: e.target.value })} slotProps={{ inputLabel: { shrink: true } }} sx={makeFieldSx(!!filters.to)} />
        </Box>
      </Box>

      {activeCount > 0 && (
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', px: 2.5, pb: 1.5, pt: 0 }}>
          {filters.searchTerm && (
            <Chip size='small' label={`${t?.filter?.chips?.search ?? 'Search'}: "${filters.searchTerm}"`} onDelete={() => onFiltersChange({ ...filters, searchTerm: '' })} color='primary' variant='outlined' sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }} />
          )}
          {filters.status && (
            <Chip size='small' label={`${t?.filter?.chips?.status ?? 'Status'}: ${statusOptions.find(o => o.value === filters.status)?.label}`} onDelete={() => onFiltersChange({ ...filters, status: '' })} color='primary' variant='outlined' sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }} />
          )}
          {filters.type && (
            <Chip size='small' label={`${t?.filter?.chips?.type ?? 'Type'}: ${typeOptions.find(o => o.value === filters.type)?.label}`} onDelete={() => onFiltersChange({ ...filters, type: '' })} color='primary' variant='outlined' sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }} />
          )}
          {filters.assignedToId && (
            <Chip size='small' label={`${t?.filter?.chips?.assignedTo ?? 'Assignee'}: ${selectedUser ? (isAr ? (selectedUser as any).fullNameAr || selectedUser.fullName : selectedUser.fullName) : filters.assignedToId}`} onDelete={() => onFiltersChange({ ...filters, assignedToId: '' })} color='primary' variant='outlined' sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }} />
          )}
          {filters.from && (
            <Chip size='small' label={`${t?.filter?.chips?.from ?? 'From'}: ${filters.from}`} onDelete={() => onFiltersChange({ ...filters, from: '' })} color='primary' variant='outlined' sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }} />
          )}
          {filters.to && (
            <Chip size='small' label={`${t?.filter?.chips?.to ?? 'To'}: ${filters.to}`} onDelete={() => onFiltersChange({ ...filters, to: '' })} color='primary' variant='outlined' sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }} />
          )}
        </Box>
      )}
    </Box>
  )
}

export default ObservationFiltersComponent
