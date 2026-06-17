'use client'

/**
 * EnvTemplatesFilters — search + status + case type filters for the templates list.
 * Translations: useEnvironmentalTranslations → t.templates.list.filter / t.common
 */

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

import type { CaseTypeDTO } from '@/services/operations-safety-services/environmental'
import { useEnvironmentalTranslations } from '@/hooks/useEnvironmentalTranslations'

const makeFieldSx = (active: boolean) => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: '14px',
    transition: 'box-shadow 0.2s, border-color 0.2s',
    bgcolor: active ? 'primary.lighter' : 'transparent',
    '& fieldset': { borderColor: active ? 'primary.light' : 'divider', borderWidth: active ? '2px' : '1.5px' },
    '&:hover fieldset': { borderColor: 'primary.light' },
    '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' },
    '&.Mui-focused': { boxShadow: '0 0 0 3px rgba(var(--mui-palette-primary-mainChannel) / 0.10)' }
  },
  '& .MuiOutlinedInput-input': { fontSize: '0.875rem' }
})

const makeSelectSx = (active: boolean) => ({
  borderRadius: '14px',
  fontSize: '0.875rem',
  bgcolor: active ? 'primary.lighter' : 'transparent',
  transition: 'box-shadow 0.2s, border-color 0.2s',
  '& .MuiOutlinedInput-notchedOutline': {
    borderColor: active ? 'primary.light' : 'divider',
    borderWidth: active ? '2px' : '1.5px'
  },
  '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'primary.light' },
  '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'primary.main', borderWidth: '2px' },
  '&.Mui-focused': { boxShadow: '0 0 0 3px rgba(var(--mui-palette-primary-mainChannel) / 0.10)' }
})

type Filters = { isActive: string; caseTypeId: string }

type Props = {
  search: string
  filters: Filters
  loading: boolean
  caseTypes: CaseTypeDTO[]
  onSearchChange: (v: string) => void
  onFiltersChange: (f: Filters) => void
  onRefresh: () => void
}

const EnvTemplatesFilters = ({
  search,
  filters,
  loading,
  caseTypes,
  onSearchChange,
  onFiltersChange,
  onRefresh
}: Props) => {
  const t = useEnvironmentalTranslations()
  const f = t?.templates?.list?.filter
  const tc = t?.common

  const STATUS_OPTIONS = [
    { value: '', label: f?.allStatuses ?? 'All Statuses' },
    { value: 'true', label: tc?.active ?? 'Active' },
    { value: 'false', label: tc?.inactive ?? 'Inactive' }
  ]

  const activeFilterCount = (search ? 1 : 0) + (filters.isActive !== '' ? 1 : 0) + (filters.caseTypeId !== '' ? 1 : 0)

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
          <i className='ri-filter-3-line' style={{ fontSize: 18, color: 'var(--mui-palette-primary-main)' }} />
          <Typography variant='subtitle2' fontWeight={600} color='text.primary'>
            {f?.label ?? 'Filters'}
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
          {activeFilterCount > 0 && (
            <Button
              size='small'
              variant='text'
              color='error'
              onClick={() => {
                onSearchChange('')
                onFiltersChange({ isActive: '', caseTypeId: '' })
              }}
              sx={{ fontSize: '0.75rem' }}
            >
              {f?.clearAll ?? 'Clear all'}
            </Button>
          )}
          <Tooltip title={tc?.refresh ?? 'Refresh'}>
            <IconButton size='small' onClick={onRefresh} disabled={loading}>
              <i className='ri-refresh-line' style={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Filter fields */}
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <TextField
          id='env-templates-search'
          size='small'
          placeholder={f?.searchLabel ?? 'Search templates...'}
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
          value={filters.caseTypeId}
          onChange={e => onFiltersChange({ ...filters, caseTypeId: e.target.value })}
          displayEmpty
          sx={{ ...makeSelectSx(!!filters.caseTypeId), minWidth: 180 }}
        >
          <MenuItem value=''>{f?.allCaseTypes ?? 'All Case Types'}</MenuItem>
          {caseTypes.map(ct => (
            <MenuItem key={ct.id} value={ct.id}>
              {ct.name}
            </MenuItem>
          ))}
        </Select>

        <Select
          size='small'
          value={filters.isActive}
          onChange={e => onFiltersChange({ ...filters, isActive: e.target.value })}
          displayEmpty
          sx={{ ...makeSelectSx(!!filters.isActive), minWidth: 150 }}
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

export default EnvTemplatesFilters
