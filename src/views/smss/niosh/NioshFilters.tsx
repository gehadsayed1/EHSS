'use client'

/**
 * NioshFilters.tsx
 *
 * Presentational filter bar for the NIOSH analyses list.
 * Fully controlled — owns zero state.
 * Follows RiskTableFilters pattern exactly.
 */

import { useParams } from 'next/navigation'

import Box from '@mui/material/Box'
import TextField from '@mui/material/TextField'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import InputAdornment from '@mui/material/InputAdornment'
import Typography from '@mui/material/Typography'
import Autocomplete from '@mui/material/Autocomplete'
import Chip from '@mui/material/Chip'
import Button from '@mui/material/Button'

import { useDictionary } from '@/contexts/DictionaryContext'

// ─── Shared input height token ────────────────────────────────────────────────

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

// ─── Props ────────────────────────────────────────────────────────────────────

export type NioshFiltersState = {
  riskStatus: string
  departmentId: string
}

type Props = {
  globalFilter: string
  filters: NioshFiltersState
  departments: { id: string; name: string; nameAr?: string }[]
  totalRows: number
  loading: boolean
  onGlobalFilterChange: (value: string) => void
  onFiltersChange: (filters: NioshFiltersState) => void
  onRefresh: () => void
}

// ─── Component ────────────────────────────────────────────────────────────────

const NioshFilters = ({
  globalFilter,
  filters,
  departments,
  totalRows,
  loading,
  onGlobalFilterChange,
  onFiltersChange,
  onRefresh
}: Props) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const dict = useDictionary()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const t = (dict as any)?.niosh

  const RISK_LEVEL_OPTIONS = [
    { value: '', label: t?.filters?.allRiskLevels ?? 'All Risk Levels' },
    { value: '0', label: t?.enums?.riskStatus?.['1'] ?? 'Acceptable' },
    { value: '1', label: t?.enums?.riskStatus?.['2'] ?? 'Moderate Risk' },
    { value: '2', label: t?.enums?.riskStatus?.['3'] ?? 'High Risk' }
  ]

  const DEPARTMENT_OPTIONS = [
    { value: '', label: t?.filters?.allDepartments ?? 'All Departments' },
    ...departments.map(d => ({ value: d.id, label: isAr && d.nameAr ? d.nameAr : d.name }))
  ]

  const selectedRiskLevel = RISK_LEVEL_OPTIONS.find(o => o.value === filters.riskStatus) ?? RISK_LEVEL_OPTIONS[0]
  const selectedDepartment = DEPARTMENT_OPTIONS.find(o => o.value === filters.departmentId) ?? DEPARTMENT_OPTIONS[0]

  const activeFilterCount =
    (filters.riskStatus !== '' ? 1 : 0) + (filters.departmentId !== '' ? 1 : 0) + (globalFilter ? 1 : 0)

  const handleClearAll = () => {
    onGlobalFilterChange('')
    onFiltersChange({ riskStatus: '', departmentId: '' })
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
      {/* ── Filter header bar ── */}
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
            {t?.filters?.label ?? 'Filters'}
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
          {!loading && (
            <Typography variant='caption' color='text.disabled' sx={{ whiteSpace: 'nowrap' }}>
              {totalRows} {t?.filters?.results ?? 'results'}
            </Typography>
          )}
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
              {t?.filters?.clearAll ?? 'Clear all'}
            </Button>
          )}
          <Tooltip title={t?.common?.refresh ?? 'Refresh'}>
            <IconButton
              onClick={onRefresh}
              size='small'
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

      {/* ── Filter fields row ── */}
      <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-end', flexWrap: 'wrap', px: 2.5, py: 2 }}>
        {/* Search */}
        <Box sx={{ flex: 1, minWidth: 220 }}>
          <Typography
            variant='caption'
            fontWeight={600}
            color='text.secondary'
            sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}
          >
            {t?.filters?.searchLabel ?? 'Search'}
          </Typography>
          <TextField
            size='small'
            fullWidth
            placeholder={t?.filters?.searchPlaceholder ?? 'Search analyses…'}
            value={globalFilter}
            onChange={e => onGlobalFilterChange(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position='start'>
                  <i className='ri-search-line' style={{ fontSize: 15, opacity: 0.45 }} />
                </InputAdornment>
              ),
              endAdornment: globalFilter ? (
                <InputAdornment position='end'>
                  <IconButton size='small' onClick={() => onGlobalFilterChange('')} edge='end' sx={{ p: 0.25 }}>
                    <i className='ri-close-line' style={{ fontSize: 14 }} />
                  </IconButton>
                </InputAdornment>
              ) : undefined
            }}
            sx={makeFieldSx(!!globalFilter)}
          />
        </Box>

        {/* Risk Level */}
        <Box sx={{ minWidth: 160 }}>
          <Typography
            variant='caption'
            fontWeight={600}
            color='text.secondary'
            sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}
          >
            {t?.table?.columns?.riskLevel ?? 'Risk Level'}
          </Typography>
          <Autocomplete
            size='small'
            options={RISK_LEVEL_OPTIONS}
            getOptionLabel={o => o.label}
            isOptionEqualToValue={(o, v) => o.value === v.value}
            value={selectedRiskLevel}
            onChange={(_, v) => onFiltersChange({ ...filters, riskStatus: v?.value ?? '' })}
            disableClearable
            renderOption={(props, o) => (
              <Box component='li' {...props} key={o.value}>
                <Typography variant='body2' fontWeight={500}>
                  {o.label}
                </Typography>
              </Box>
            )}
            renderInput={params => (
              <TextField
                {...params}
                placeholder={t?.filters?.allRiskLevels ?? 'All Risk Levels'}
                sx={makeFieldSx(filters.riskStatus !== '')}
              />
            )}
          />
        </Box>

        {/* Department */}
        <Box sx={{ minWidth: 175 }}>
          <Typography
            variant='caption'
            fontWeight={600}
            color='text.secondary'
            sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}
          >
            {t?.table?.columns?.department ?? 'Department'}
          </Typography>
          <Autocomplete
            size='small'
            options={DEPARTMENT_OPTIONS}
            getOptionLabel={o => o.label}
            isOptionEqualToValue={(o, v) => o.value === v.value}
            value={selectedDepartment}
            onChange={(_, v) => onFiltersChange({ ...filters, departmentId: v?.value ?? '' })}
            disableClearable
            renderOption={(props, o) => (
              <Box component='li' {...props} key={o.value}>
                <Typography variant='body2' fontWeight={500}>
                  {o.label}
                </Typography>
              </Box>
            )}
            renderInput={params => (
              <TextField
                {...params}
                placeholder={t?.filters?.allDepartments ?? 'All Departments'}
                sx={makeFieldSx(filters.departmentId !== '')}
              />
            )}
          />
        </Box>
      </Box>

      {/* ── Active filter chips ── */}
      {activeFilterCount > 0 && (
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', px: 2.5, pb: 1.5, pt: 0 }}>
          {globalFilter && (
            <Chip
              size='small'
              label={`${t?.filters?.searchLabel ?? 'Search'}: "${globalFilter}"`}
              onDelete={() => onGlobalFilterChange('')}
              color='primary'
              variant='outlined'
              sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
            />
          )}
          {filters.riskStatus !== '' && (
            <Chip
              size='small'
              label={`${t?.table?.columns?.riskLevel ?? 'Risk Level'}: ${RISK_LEVEL_OPTIONS.find(o => o.value === filters.riskStatus)?.label}`}
              onDelete={() => onFiltersChange({ ...filters, riskStatus: '' })}
              color='primary'
              variant='outlined'
              sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
            />
          )}
          {filters.departmentId !== '' && (
            <Chip
              size='small'
              label={`${t?.table?.columns?.department ?? 'Department'}: ${DEPARTMENT_OPTIONS.find(o => o.value === filters.departmentId)?.label}`}
              onDelete={() => onFiltersChange({ ...filters, departmentId: '' })}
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

export default NioshFilters
