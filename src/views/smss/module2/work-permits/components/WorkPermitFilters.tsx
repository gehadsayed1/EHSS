'use client'

import { useState, useEffect, useRef } from 'react'
import { useParams } from 'next/navigation'
import { Box, TextField, MenuItem, Button, Typography, InputAdornment } from '@mui/material'
import { useWorkPermitTranslations } from '@/hooks/useWorkPermitTranslations'
import { WorkPermitStatus } from '@/services/operations-safety-services/workPermits'

export interface PermitFilters {
  searchTerm: string
  status: string
  executorId: string
  from: string
  to: string
}

interface Props {
  filters: PermitFilters
  onFiltersChange: (filters: PermitFilters) => void
  onClearFilters: () => void
  users?: { id: string; fullName: string; fullNameAr: string }[]
}

const INPUT_HEIGHT = 40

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
    if (!isMounted.current) { isMounted.current = true; return }
    const timer = setTimeout(() => onChangeRef.current(value), debounce)
    return () => clearTimeout(timer)
  }, [value, debounce])

  return <TextField {...props} value={value} onChange={e => setValue(e.target.value)} size='small' />
}

const WorkPermitFilters = ({ filters, onFiltersChange, onClearFilters, users = [] }: Props) => {
  const t = useWorkPermitTranslations()
  const { lang } = useParams()
  const langValue = (Array.isArray(lang) ? lang[0] : lang) || 'en'
  const isAr = langValue === 'ar'

  const statusOptions = [
    { value: '', label: t?.filter?.allStatuses ?? 'All Statuses' },
    { value: String(WorkPermitStatus.Draft), label: t?.status?.draft ?? 'Draft' },
    { value: String(WorkPermitStatus.Pending), label: t?.status?.pending ?? 'Pending' },
    { value: String(WorkPermitStatus.Approved), label: t?.status?.approved ?? 'Approved' },
    { value: String(WorkPermitStatus.InProgress), label: t?.status?.inProgress ?? 'In Progress' },
    { value: String(WorkPermitStatus.Completed), label: t?.status?.completed ?? 'Completed' },
    { value: String(WorkPermitStatus.Closed), label: t?.status?.closed ?? 'Closed' }
  ]

  const hasFilters = !!(filters.searchTerm || filters.status || filters.executorId || filters.from || filters.to)

  return (
    <Box
      sx={{
        display: 'flex',
        gap: 1.5,
        alignItems: 'flex-end',
        flexWrap: 'wrap',
        p: 2,
        borderRadius: '14px',
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper'
      }}
    >
      <Box sx={{ flex: '1 1 180px', minWidth: 140 }}>
        <Typography variant='caption' fontWeight={600} color='text.secondary' sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}>
          {t?.filter?.search ?? 'Search'}
        </Typography>
        <DebouncedInput
          fullWidth
          placeholder={t?.filter?.searchPlaceholder ?? 'Search permits...'}
          value={filters.searchTerm}
          onChange={v => onFiltersChange({ ...filters, searchTerm: v })}
          InputProps={{
            startAdornment: (
              <InputAdornment position='start'>
                <i className='ri-search-line' style={{ fontSize: 15, opacity: 0.45 }} />
              </InputAdornment>
            )
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              height: INPUT_HEIGHT,
              borderRadius: '10px',
              '& fieldset': { borderColor: 'divider', borderWidth: '1.5px' },
              '&:hover fieldset': { borderColor: 'primary.light' },
              '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' }
            },
            '& .MuiOutlinedInput-input': { fontSize: '0.875rem', py: 0 }
          }}
        />
      </Box>

      <Box sx={{ minWidth: 120 }}>
        <Typography variant='caption' fontWeight={600} color='text.secondary' sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}>
          {t?.filter?.status ?? 'Status'}
        </Typography>
        <TextField
          select
          fullWidth
          value={filters.status}
          onChange={e => onFiltersChange({ ...filters, status: e.target.value })}
          sx={{
            '& .MuiOutlinedInput-root': {
              height: INPUT_HEIGHT,
              borderRadius: '10px',
              '& fieldset': { borderColor: 'divider', borderWidth: '1.5px' },
              '&:hover fieldset': { borderColor: 'primary.light' },
              '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' }
            },
            '& .MuiOutlinedInput-input': { fontSize: '0.875rem', py: 0 }
          }}
        >
          {statusOptions.map(opt => (
            <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
          ))}
        </TextField>
      </Box>

      <Box sx={{ minWidth: 150 }}>
        <Typography variant='caption' fontWeight={600} color='text.secondary' sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}>
          {t?.filter?.executor ?? 'Executor'}
        </Typography>
        <TextField
          select
          fullWidth
          value={filters.executorId}
          onChange={e => onFiltersChange({ ...filters, executorId: e.target.value })}
          sx={{
            '& .MuiOutlinedInput-root': {
              height: INPUT_HEIGHT,
              borderRadius: '10px',
              '& fieldset': { borderColor: 'divider', borderWidth: '1.5px' },
              '&:hover fieldset': { borderColor: 'primary.light' },
              '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' }
            },
            '& .MuiOutlinedInput-input': { fontSize: '0.875rem', py: 0 }
          }}
        >
          <MenuItem value=''>{t?.filter?.allExecutors ?? 'All Executors'}</MenuItem>
          {users.map(u => (
            <MenuItem key={u.id} value={u.id}>{isAr && u.fullNameAr ? u.fullNameAr : u.fullName}</MenuItem>
          ))}
        </TextField>
      </Box>

      <Box sx={{ minWidth: 130 }}>
        <Typography variant='caption' fontWeight={600} color='text.secondary' sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}>
          {t?.filter?.fromDate ?? 'From'}
        </Typography>
        <TextField
          type='date'
          fullWidth
          value={filters.from}
          onChange={e => onFiltersChange({ ...filters, from: e.target.value })}
          slotProps={{ inputLabel: { shrink: true } }}
          sx={{
            '& .MuiOutlinedInput-root': {
              height: INPUT_HEIGHT,
              borderRadius: '10px',
              '& fieldset': { borderColor: 'divider', borderWidth: '1.5px' },
              '&:hover fieldset': { borderColor: 'primary.light' },
              '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' }
            },
            '& .MuiOutlinedInput-input': { fontSize: '0.875rem', py: 0 }
          }}
        />
      </Box>

      <Box sx={{ minWidth: 130 }}>
        <Typography variant='caption' fontWeight={600} color='text.secondary' sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}>
          {t?.filter?.toDate ?? 'To'}
        </Typography>
        <TextField
          type='date'
          fullWidth
          value={filters.to}
          onChange={e => onFiltersChange({ ...filters, to: e.target.value })}
          slotProps={{ inputLabel: { shrink: true } }}
          sx={{
            '& .MuiOutlinedInput-root': {
              height: INPUT_HEIGHT,
              borderRadius: '10px',
              '& fieldset': { borderColor: 'divider', borderWidth: '1.5px' },
              '&:hover fieldset': { borderColor: 'primary.light' },
              '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' }
            },
            '& .MuiOutlinedInput-input': { fontSize: '0.875rem', py: 0 }
          }}
        />
      </Box>

      <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-end', pb: 0 }}>
        {hasFilters && (
          <Button
            variant='outlined'
            color='error'
            size='small'
            onClick={onClearFilters}
            startIcon={<i className='ri-close-line' />}
            sx={{
              height: INPUT_HEIGHT,
              borderRadius: '10px',
              fontWeight: 600,
              textTransform: 'none',
              minWidth: 0
            }}
          >
            {t?.filter?.clearAll ?? 'Clear'}
          </Button>
        )}
      </Box>
    </Box>
  )
}

export default WorkPermitFilters
