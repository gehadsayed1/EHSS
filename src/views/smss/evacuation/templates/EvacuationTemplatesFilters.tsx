'use client'

import {
  Box,
  TextField,
  InputAdornment,
  MenuItem,
  Select,
  Typography,
  IconButton,
  Tooltip,
  Chip,
  Button
} from '@mui/material'
import { useEvacuationTranslations } from '@/hooks/useEvacuationTranslations'

const makeFieldSx = (active: boolean) => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: '14px',
    transition: 'box-shadow 0.2s, border-color 0.2s',
    bgcolor: active ? 'warning.lighter' : 'transparent',
    '& fieldset': { borderColor: active ? 'warning.light' : 'divider', borderWidth: active ? '2px' : '1.5px' },
    '&:hover fieldset': { borderColor: 'warning.light' },
    '&.Mui-focused fieldset': { borderColor: 'warning.main', borderWidth: '2px' },
    '&.Mui-focused': { boxShadow: '0 0 0 3px rgba(var(--mui-palette-warning-mainChannel) / 0.10)' }
  },
  '& .MuiOutlinedInput-input': { fontSize: '0.875rem' }
})

const makeSelectSx = (active: boolean) => ({
  borderRadius: '14px',
  fontSize: '0.875rem',
  bgcolor: active ? 'warning.lighter' : 'transparent',
  transition: 'box-shadow 0.2s, border-color 0.2s',
  '& .MuiOutlinedInput-notchedOutline': {
    borderColor: active ? 'warning.light' : 'divider',
    borderWidth: active ? '2px' : '1.5px'
  },
  '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'warning.light' },
  '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'warning.main', borderWidth: '2px' }
})

export type TemplateFilters = { isActive: string }

type Props = {
  search: string
  filters: TemplateFilters
  loading: boolean
  onSearchChange: (v: string) => void
  onFiltersChange: (f: TemplateFilters) => void
  onRefresh: () => void
}

const EvacuationTemplatesFilters = ({
  search,
  filters,
  loading,
  onSearchChange,
  onFiltersChange,
  onRefresh
}: Props) => {
  const t = useEvacuationTranslations()
  const tl = t.templates

  const STATUS_OPTIONS = [
    { value: '', label: tl.list.filter.allStatuses },
    { value: 'true', label: t.common.active },
    { value: 'false', label: t.common.inactive }
  ]

  const activeFilterCount = (search ? 1 : 0) + (filters.isActive !== '' ? 1 : 0)

  return (
    <Box
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: '16px',
        p: 2.5,
        mb: 3,
        bgcolor: 'background.paper',
        boxShadow: '0 1px 4px rgba(0,0,0,0.04)'
      }}
    >
      {/* Header row */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <i className='ri-filter-3-line' style={{ fontSize: 18, color: 'var(--mui-palette-warning-main)' }} />
          <Typography variant='subtitle2' fontWeight={600} color='text.primary'>
            {tl.list.filter.label}
          </Typography>
          {activeFilterCount > 0 && (
            <Chip
              label={activeFilterCount}
              size='small'
              color='warning'
              sx={{ height: 20, fontSize: '0.7rem', fontWeight: 700 }}
            />
          )}
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          {activeFilterCount > 0 && (
            <Button
              size='small'
              variant='text'
              color='error'
              onClick={() => {
                onSearchChange('')
                onFiltersChange({ isActive: '' })
              }}
              sx={{ fontSize: '0.75rem' }}
            >
              {tl.list.filter.clearAll}
            </Button>
          )}
          <Tooltip title={t.common.view}>
            <IconButton size='small' onClick={onRefresh} disabled={loading}>
              <i className='ri-refresh-line' style={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Filter fields */}
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <TextField
          size='small'
          placeholder={tl.list.filter.searchLabel}
          value={search}
          onChange={e => onSearchChange(e.target.value)}
          sx={{ ...makeFieldSx(!!search), minWidth: 220, flex: 1 }}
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

        <Select
          size='small'
          value={filters.isActive}
          onChange={e => onFiltersChange({ ...filters, isActive: e.target.value })}
          displayEmpty
          sx={{ ...makeSelectSx(!!filters.isActive), minWidth: 160 }}
        >
          {STATUS_OPTIONS.map(opt => (
            <MenuItem key={opt.value} value={opt.value}>
              {opt.label}
            </MenuItem>
          ))}
        </Select>
      </Box>
    </Box>
  )
}

export default EvacuationTemplatesFilters
