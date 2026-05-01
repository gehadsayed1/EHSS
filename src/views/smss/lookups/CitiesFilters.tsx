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
import { useLookupsTranslations } from '@/hooks/useLookupsTranslations'
import { useLocale } from '@/app/[lang]/(modules)/risk-management/_context/LocaleContext'
import type { RegionDataType } from '@/services/lookupService'

const makeFieldSx = (active: boolean) => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: '14px',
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

type Filters = { isActive: string; regionCode: string }

type Props = {
  search: string
  filters: Filters
  regions: RegionDataType[]
  loading: boolean
  onSearchChange: (v: string) => void
  onFiltersChange: (f: Filters) => void
  onRefresh: () => void
}

const CitiesFilters = ({ search, filters, regions, loading, onSearchChange, onFiltersChange, onRefresh }: Props) => {
  const t = useLookupsTranslations()
  const locale = useLocale()
  const isAr = locale === 'ar'

  const STATUS_OPTIONS = [
    { value: '', label: t?.cities?.filter?.allStatuses ?? 'All Statuses' },
    { value: 'true', label: t?.common?.active ?? 'Active' },
    { value: 'false', label: t?.common?.inactive ?? 'Inactive' }
  ]

  const REGION_OPTIONS = [
    { value: '', label: t?.cities?.filter?.allRegions ?? 'All Regions' },
    ...regions.map(r => ({ value: r.code, label: isAr && r.nameAr ? r.nameAr : r.name }))
  ]

  const activeFilterCount = (search ? 1 : 0) + (filters.isActive !== '' ? 1 : 0) + (filters.regionCode !== '' ? 1 : 0)

  const handleClearAll = () => {
    onSearchChange('')
    onFiltersChange({ isActive: '', regionCode: '' })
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
      {/* ── Header bar ── */}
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
            {t?.cities?.filter?.label ?? 'Filters'}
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
          {activeFilterCount > 0 && (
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
              {t?.cities?.filter?.clearAll ?? 'Clear all'}
            </Button>
          )}
          <Tooltip title={t?.common?.refresh ?? 'Refresh'}>
            <IconButton
              onClick={onRefresh}
              size='small'
              disabled={loading}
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

      {/* ── Filter fields ── */}
      <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-end', flexWrap: 'wrap', px: 2.5, py: 2 }}>
        {/* Search */}
        <Box sx={{ flex: 1, minWidth: 220 }}>
          <Typography
            variant='caption'
            fontWeight={600}
            color='text.secondary'
            sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}
          >
            {t?.cities?.filter?.searchLabel ?? 'Search'}
          </Typography>
          <TextField
            size='small'
            fullWidth
            placeholder={t?.cities?.filter?.searchLabel ?? 'Search cities...'}
            value={search}
            onChange={e => onSearchChange(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position='start'>
                  <i className='ri-search-line' style={{ fontSize: 15, opacity: 0.45 }} />
                </InputAdornment>
              ),
              endAdornment: search ? (
                <InputAdornment position='end'>
                  <IconButton size='small' onClick={() => onSearchChange('')} edge='end' sx={{ p: 0.25 }}>
                    <i className='ri-close-line' style={{ fontSize: 14 }} />
                  </IconButton>
                </InputAdornment>
              ) : undefined
            }}
            sx={makeFieldSx(!!search)}
          />
        </Box>

        {/* Region */}
        <Box sx={{ minWidth: 180 }}>
          <Typography
            variant='caption'
            fontWeight={600}
            color='text.secondary'
            sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}
          >
            {t?.cities?.filter?.region ?? 'Region'}
          </Typography>
          <Select
            size='small'
            value={filters.regionCode}
            displayEmpty
            onChange={e => onFiltersChange({ ...filters, regionCode: e.target.value })}
            sx={{ minWidth: 180, ...makeSelectSx(filters.regionCode !== '') }}
          >
            {REGION_OPTIONS.map(o => (
              <MenuItem key={o.value} value={o.value}>
                {o.label}
              </MenuItem>
            ))}
          </Select>
        </Box>

        {/* Status */}
        <Box sx={{ minWidth: 160 }}>
          <Typography
            variant='caption'
            fontWeight={600}
            color='text.secondary'
            sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}
          >
            {t?.cities?.filter?.status ?? 'Status'}
          </Typography>
          <Select
            size='small'
            value={filters.isActive}
            displayEmpty
            onChange={e => onFiltersChange({ ...filters, isActive: e.target.value })}
            sx={{ minWidth: 160, ...makeSelectSx(filters.isActive !== '') }}
          >
            {STATUS_OPTIONS.map(o => (
              <MenuItem key={o.value} value={o.value}>
                {o.label}
              </MenuItem>
            ))}
          </Select>
        </Box>
      </Box>

      {/* ── Active filter chips ── */}
      {activeFilterCount > 0 && (
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', px: 2.5, pb: 1.5, pt: 0 }}>
          {search && (
            <Chip
              size='small'
              label={`${t?.cities?.filter?.searchLabel ?? 'Search'}: "${search}"`}
              onDelete={() => onSearchChange('')}
              color='primary'
              variant='outlined'
              sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
            />
          )}
          {filters.regionCode !== '' && (
            <Chip
              size='small'
              label={`${t?.cities?.filter?.region ?? 'Region'}: ${REGION_OPTIONS.find(o => o.value === filters.regionCode)?.label}`}
              onDelete={() => onFiltersChange({ ...filters, regionCode: '' })}
              color='primary'
              variant='outlined'
              sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
            />
          )}
          {filters.isActive !== '' && (
            <Chip
              size='small'
              label={`${t?.cities?.filter?.status ?? 'Status'}: ${STATUS_OPTIONS.find(o => o.value === filters.isActive)?.label}`}
              onDelete={() => onFiltersChange({ ...filters, isActive: '' })}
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

export default CitiesFilters
