'use client'

/**
 * RiskTableFilters — presentational filter bar.
 *
 * Receives all filter state and callbacks as props.
 * Owns zero state of its own — fully controlled.
 */

import {
  Box,
  TextField,
  IconButton,
  Tooltip,
  InputAdornment,
  Typography,
  Autocomplete,
  Chip,
  Button
} from '@mui/material'

import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import { useLocale } from '@/app/[lang]/(modules)/risk-management/_context/LocaleContext'

// ─── Shared input height token ────────────────────────────────────────────────
// Single value used by every field so they are pixel-perfect identical.
const INPUT_HEIGHT = 40

// Shared sx applied to every TextField / Autocomplete renderInput.
// height on the root clips the box; overflow:hidden prevents MUI internals
// from pushing the border taller than INPUT_HEIGHT.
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

  // Remove all vertical padding from the native input so height alone controls size
  '& .MuiOutlinedInput-input': { fontSize: '0.875rem', py: 0 },

  // Autocomplete popup button — keep it vertically centred inside the fixed height
  '& .MuiAutocomplete-endAdornment': { top: '50%', transform: 'translateY(-50%)' }
})

export type RiskFilters = {
  status: string
  departmentId: string
  isChemical: string
}

type Props = {
  globalFilter: string
  filters: RiskFilters
  departments: { id: string; name: string; nameAr?: string }[]
  statuses: { status: number; statusName: string }[]
  totalRows: number
  loading: boolean
  onGlobalFilterChange: (value: string) => void
  onFiltersChange: (filters: RiskFilters) => void
  onRefresh: () => void
}

const RiskTableFilters = ({
  globalFilter,
  filters,
  departments,
  statuses,
  totalRows,
  loading,
  onGlobalFilterChange,
  onFiltersChange,
  onRefresh
}: Props) => {
  const t = useRiskTranslations()
  const locale = useLocale()

  const STATUS_OPTIONS = [
    { value: '', label: t?.table?.filter?.allStatuses ?? 'All Statuses' },
    ...statuses.map(s => ({ value: s.status.toString(), label: s.statusName }))
  ]

  const DEPARTMENT_OPTIONS = [
    { value: '', label: t?.table?.filter?.allDepartments ?? 'All Departments' },
    ...departments.map(d => ({
      value: d.id,
      label: locale === 'ar' && d.nameAr ? d.nameAr : d.name
    }))
  ]

  const CHEMICAL_OPTIONS = [
    { value: '', label: t?.table?.filter?.allTypes ?? 'All Types' },
    { value: 'true', label: t?.table?.filter?.chemicalRisks ?? 'Chemical Risks' },
    { value: 'false', label: t?.table?.filter?.nonChemicalRisks ?? 'Non-Chemical Risks' }
  ]

  const selectedStatus = STATUS_OPTIONS.find(o => o.value === filters.status) ?? STATUS_OPTIONS[0]
  const selectedDepartment = DEPARTMENT_OPTIONS.find(o => o.value === filters.departmentId) ?? DEPARTMENT_OPTIONS[0]
  const selectedChemical = CHEMICAL_OPTIONS.find(o => o.value === filters.isChemical) ?? CHEMICAL_OPTIONS[0]

  const activeFilterCount =
    (filters.status !== '' ? 1 : 0) + (filters.departmentId !== '' ? 1 : 0) + (filters.isChemical !== '' ? 1 : 0) + (globalFilter ? 1 : 0)

  const handleClearAll = () => {
    onGlobalFilterChange('')
    onFiltersChange({ status: '', departmentId: '', isChemical: '' })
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
            {t?.table?.filter?.label ?? 'Filters'}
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
              {totalRows} {totalRows !== 1 ? (t?.common?.resultsPlural ?? 'results') : (t?.common?.results ?? 'result')}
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
              {t?.table?.filter?.clearAll ?? 'Clear all'}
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
            {t?.table?.filter?.searchLabel ?? 'Search'}
          </Typography>
          <TextField
            size='small'
            fullWidth
            placeholder={t?.table?.search ?? 'Search risks…'}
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

        {/* Status */}
        <Box sx={{ minWidth: 160 }}>
          <Typography
            variant='caption'
            fontWeight={600}
            color='text.secondary'
            sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}
          >
            {t?.table?.columns?.status ?? 'Status'}
          </Typography>
          <Autocomplete
            size='small'
            options={STATUS_OPTIONS}
            getOptionLabel={o => o.label}
            isOptionEqualToValue={(o, v) => o.value === v.value}
            value={selectedStatus}
            onChange={(_, v) => onFiltersChange({ ...filters, status: v?.value ?? '' })}
            disableClearable
            renderOption={(props, o) => {
              const { key, ...r } = props

              
return (
                <Box
                  key={key}
                  component='li'
                  {...r}
                  sx={{ flexDirection: 'column', alignItems: 'flex-start !important', py: '6px !important' }}
                >
                  <Typography variant='body2' fontWeight={500}>
                    {o.label}
                  </Typography>
                </Box>
              )
            }}
            renderInput={params => (
              <TextField
                {...params}
                placeholder={t?.table?.filter?.allStatuses ?? 'All Statuses'}
                sx={makeFieldSx(filters.status !== '')}
              />
            )}
          />
        </Box>

        {/* Chemical Type */}
        <Box sx={{ minWidth: 155 }}>
          <Typography
            variant='caption'
            fontWeight={600}
            color='text.secondary'
            sx={{ display: 'block', mb: 0.75, fontSize: '0.78rem' }}
          >
            {t?.table?.filter?.type ?? 'Type'}
          </Typography>
          <Autocomplete
            size='small'
            options={CHEMICAL_OPTIONS}
            getOptionLabel={o => o.label}
            isOptionEqualToValue={(o, v) => o.value === v.value}
            value={selectedChemical}
            onChange={(_, v) => onFiltersChange({ ...filters, isChemical: v?.value ?? '' })}
            disableClearable
            renderOption={(props, o) => {
              const { key, ...r } = props

              
return (
                <Box
                  key={key}
                  component='li'
                  {...r}
                  sx={{ flexDirection: 'column', alignItems: 'flex-start !important', py: '6px !important' }}
                >
                  <Typography variant='body2' fontWeight={500}>
                    {o.label}
                  </Typography>
                </Box>
              )
            }}
            renderInput={params => (
              <TextField
                {...params}
                placeholder={t?.table?.filter?.allTypes ?? 'All Types'}
                sx={makeFieldSx(filters.isChemical !== '')}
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
            renderOption={(props, o) => {
              const { key, ...r } = props

              
return (
                <Box
                  key={key}
                  component='li'
                  {...r}
                  sx={{ flexDirection: 'column', alignItems: 'flex-start !important', py: '6px !important' }}
                >
                  <Typography variant='body2' fontWeight={500}>
                    {o.label}
                  </Typography>
                </Box>
              )
            }}
            renderInput={params => (
              <TextField
                {...params}
                placeholder={t?.table?.filter?.allDepartments ?? 'All Departments'}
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
              label={`${t?.table?.filter?.searchLabel ?? 'Search'}: "${globalFilter}"`}
              onDelete={() => onGlobalFilterChange('')}
              color='primary'
              variant='outlined'
              sx={{ height: 24, fontSize: '0.75rem', borderRadius: '6px' }}
            />
          )}
          {filters.status !== '' && (
            <Chip
              size='small'
              label={`${t?.table?.columns?.status ?? 'Status'}: ${STATUS_OPTIONS.find(o => o.value === filters.status)?.label}`}
              onDelete={() => onFiltersChange({ ...filters, status: '' })}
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
          {filters.isChemical !== '' && (
            <Chip
              size='small'
              label={`${t?.table?.filter?.type ?? 'Type'}: ${CHEMICAL_OPTIONS.find(o => o.value === filters.isChemical)?.label}`}
              onDelete={() => onFiltersChange({ ...filters, isChemical: '' })}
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

export default RiskTableFilters
