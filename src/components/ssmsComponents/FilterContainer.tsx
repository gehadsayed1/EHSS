'use client'

import type { ReactNode } from 'react'

import {
  Box,
  Typography,
  Chip,
  Button,
  IconButton,
  Tooltip,
  TextField,
  InputAdornment
} from '@mui/material'

interface FilterContainerProps {
  searchValue: string
  onSearchChange: (value: string) => void
  searchPlaceholder?: string
  onRefresh?: () => void
  loading?: boolean
  activeFilterCount?: number
  onClearAll?: () => void
  filtersLabel?: string
  clearAllLabel?: string
  refreshLabel?: string
  children?: ReactNode
}

const FilterContainer = ({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search...',
  onRefresh,
  loading = false,
  activeFilterCount = 0,
  onClearAll,
  filtersLabel = 'Filters',
  clearAllLabel = 'Clear all',
  refreshLabel = 'Refresh',
  children
}: FilterContainerProps) => {
  return (
    <Box
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: '16px',
        p: 2.5,
        bgcolor: 'background.paper'
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <i className='ri-filter-3-line' style={{ fontSize: 18, color: 'var(--mui-palette-primary-main)' }} />
          <Typography variant='subtitle2' fontWeight={600}>
            {filtersLabel}
          </Typography>
          {activeFilterCount > 0 && (
            <Chip
              label={activeFilterCount}
              size='small'
              color='primary'
              sx={{ height: 20, fontSize: '0.7rem', fontWeight: 700 }}
            />
          )}
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          {activeFilterCount > 0 && onClearAll && (
            <Button
              size='small'
              variant='text'
              color='error'
              onClick={onClearAll}
              sx={{ fontSize: '0.75rem' }}
            >
              {clearAllLabel}
            </Button>
          )}
          {onRefresh && (
            <Tooltip title={refreshLabel}>
              <span>
                <IconButton size='small' onClick={onRefresh} disabled={loading}>
                  <i className='ri-refresh-line' style={{ fontSize: 16 }} />
                </IconButton>
              </span>
            </Tooltip>
          )}
        </Box>
      </Box>
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <TextField
          size='small'
          placeholder={searchPlaceholder}
          value={searchValue}
          onChange={e => onSearchChange(e.target.value)}
          sx={{
            minWidth: 220,
            flex: 1,
            '& .MuiOutlinedInput-root': { borderRadius: '10px' }
          }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position='start'>
                  <i className='ri-search-line' style={{ fontSize: 16, color: 'var(--mui-palette-text-secondary)' }} />
                </InputAdornment>
              )
            }
          }}
        />
        {children}
      </Box>
    </Box>
  )
}

export default FilterContainer
