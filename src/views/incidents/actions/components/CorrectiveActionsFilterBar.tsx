'use client'

import { Box, TextField, InputAdornment, IconButton, FormControl, Select, MenuItem, Tooltip, Typography } from '@mui/material'

import { CAPA_STATUSES, makeFieldSx, INPUT_HEIGHT, getStatusLocalName } from './constants'

export default function CorrectiveActionsFilterBar({
  searchValue,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  onRefresh,
  totalCount,
  loading,
  locale,
  shared
}: {
  searchValue: string
  onSearchChange: (v: string) => void
  statusFilter: number | 'all'
  onStatusFilterChange: (v: number | 'all') => void
  onRefresh: () => void
  totalCount: number
  loading: boolean
  locale: string
  shared: any
}) {
  return (
    <Box sx={{ borderTop: '1px solid', borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'action.hover', px: 2.5, py: 1.5 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
        <Box sx={{ minWidth: 220, flex: { xs: '1 1 100%', sm: '0 1 auto' } }}>
          <TextField
            fullWidth
            size='small'
            placeholder={shared.Search || 'Search...'}
            value={searchValue}
            onChange={e => onSearchChange(e.target.value)}
            sx={makeFieldSx(!!searchValue)}
            InputProps={{
              startAdornment: (
                <InputAdornment position='start'>
                  <i className='ri-search-line' style={{ fontSize: 15, opacity: 0.45 }} />
                </InputAdornment>
              ),
              endAdornment: searchValue ? (
                <InputAdornment position='end'>
                  <IconButton size='small' onClick={() => onSearchChange('')} edge='end' sx={{ p: 0.25 }}>
                    <i className='ri-close-line' style={{ fontSize: 14 }} />
                  </IconButton>
                </InputAdornment>
              ) : undefined
            }}
          />
        </Box>

        <Box sx={{ minWidth: 160 }}>
          <FormControl fullWidth size='small' sx={makeFieldSx(statusFilter !== 'all')}>
            <Select
              value={statusFilter}
              displayEmpty
              onChange={e => onStatusFilterChange(e.target.value as any)}
              sx={{ height: INPUT_HEIGHT, borderRadius: '10px', '& .MuiOutlinedInput-notchedOutline': { border: '1.5px solid', borderColor: statusFilter !== 'all' ? 'primary.light' : 'divider' } }}
            >
              <MenuItem value='all'>{shared.All || 'All Statuses'}</MenuItem>
              {CAPA_STATUSES.map(status => (
                <MenuItem key={status.id} value={status.id}>{getStatusLocalName(status.id, locale)}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 'auto' }}>
          {!loading && (
            <Typography variant='caption' color='text.disabled' sx={{ whiteSpace: 'nowrap' }}>
              {totalCount} {shared.Results || 'results'}
            </Typography>
          )}
          <Tooltip title={shared.Refresh || 'Refresh'}>
            <IconButton onClick={onRefresh} size='small' sx={{ color: 'text.secondary', borderRadius: '8px', width: 28, height: 28, '&:hover': { bgcolor: 'action.selected', color: 'primary.main' } }}>
              <i className='ri-refresh-line' style={{ fontSize: 15 }} />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
    </Box>
  )
}
