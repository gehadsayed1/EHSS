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
  MenuItem,
  IconButton,
  Tooltip,
  InputAdornment,
  Card,
  CardContent,
  Divider,
  Typography,
  FormControl,
  InputLabel,
  Select,
  Autocomplete
} from '@mui/material'

// Field styling from design system
const fieldSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '14px',
    transition: 'box-shadow 0.2s, border-color 0.2s',
    '& fieldset': { borderColor: 'divider', borderWidth: '1.5px' },
    '&:hover fieldset': { borderColor: 'primary.light' },
    '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: '2px' },
    '&.Mui-focused': { boxShadow: '0 0 0 3px rgba(var(--mui-palette-primary-mainChannel) / 0.12)' }
  },
  '& .MuiInputLabel-root.Mui-focused': { color: 'primary.main' },
  '& .MuiInputLabel-root': { fontSize: '0.875rem' },
  '& .MuiOutlinedInput-input': { fontSize: '0.875rem' }
}
import { useRiskTranslations } from '@/hooks/useRiskTranslations'

export type RiskFilters = {
  status: string
  departmentId: string
}

type Props = {
  globalFilter: string
  filters: RiskFilters
  departments: { id: string; name: string }[]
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

  // Options for Autocomplete components
  const STATUS_OPTIONS = [
    { value: '', label: t?.table?.filter?.allStatuses ?? 'All Statuses', description: 'Show all risk statuses' },
    ...statuses.map(s => ({
      value: s.status.toString(),
      label: s.statusName,
      description: `Filter by ${s.statusName} status`
    }))
  ]

  const DEPARTMENT_OPTIONS = [
    { value: '', label: t?.table?.filter?.allDepartments ?? 'All Departments', description: 'Show all departments' },
    ...departments.map(d => ({
      value: d.id,
      label: d.name,
      description: `Filter by ${d.name} department`
    }))
  ]

  const selectedStatus = STATUS_OPTIONS.find(o => o.value === filters.status) ?? STATUS_OPTIONS[0]
  const selectedDepartment = DEPARTMENT_OPTIONS.find(o => o.value === filters.departmentId) ?? DEPARTMENT_OPTIONS[0]

  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px' }}>
      <CardContent sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap', py: '14px !important' }}>
        <TextField
          size='small'
          placeholder={t?.table?.search}
          value={globalFilter}
          onChange={e => onGlobalFilterChange(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position='start'>
                <i className='ri-search-line' style={{ fontSize: 16, opacity: 0.5 }} />
              </InputAdornment>
            )
          }}
          sx={{ flex: 1, minWidth: 220, ...fieldSx }}
        />

        <Autocomplete
          size='small'
          options={STATUS_OPTIONS}
          getOptionLabel={o => o.label}
          isOptionEqualToValue={(o, v) => o.value === v.value}
          value={selectedStatus}
          onChange={(_, v) => onFiltersChange({ ...filters, status: v?.value ?? '' })}
          renderOption={(props, o) => {
            const { key, ...r } = props
            return (
              <Box key={key} component='li' {...r}>
                <Typography variant='body1'>{o.label}</Typography>
                {o.description && (
                  <Typography variant='caption' color='text.disabled' display='block'>
                    {o.description}
                  </Typography>
                )}
              </Box>
            )
          }}
          renderInput={params => (
            <TextField
              {...params}
              label={t?.table?.columns?.status}
              placeholder={t?.table?.filter?.allStatuses}
              sx={fieldSx}
            />
          )}
          sx={{ minWidth: 155 }}
        />

        <Autocomplete
          size='small'
          options={DEPARTMENT_OPTIONS}
          getOptionLabel={o => o.label}
          isOptionEqualToValue={(o, v) => o.value === v.value}
          value={selectedDepartment}
          onChange={(_, v) => onFiltersChange({ ...filters, departmentId: v?.value ?? '' })}
          renderOption={(props, o) => {
            const { key, ...r } = props
            return (
              <Box key={key} component='li' {...r}>
                <Typography variant='body1'>{o.label}</Typography>
                {o.description && (
                  <Typography variant='caption' color='text.disabled' display='block'>
                    {o.description}
                  </Typography>
                )}
              </Box>
            )
          }}
          renderInput={params => (
            <TextField
              {...params}
              label={t?.table?.columns?.department}
              placeholder={t?.table?.filter?.allDepartments}
              sx={fieldSx}
            />
          )}
          sx={{ minWidth: 165 }}
        />

        <Tooltip title={t?.common?.refresh}>
          <IconButton onClick={onRefresh} size='small' sx={{ color: 'text.secondary', borderRadius: '6px' }}>
            <i className='ri-refresh-line' />
          </IconButton>
        </Tooltip>

        {!loading && (
          <>
            <Divider orientation='vertical' flexItem sx={{ display: { xs: 'none', sm: 'block' } }} />
            <Typography variant='caption' color='text.disabled' sx={{ whiteSpace: 'nowrap' }}>
              {totalRows} {totalRows !== 1 ? t?.common?.resultsPlural : t?.common?.results}
            </Typography>
          </>
        )}
      </CardContent>
    </Card>
  )
}

export default RiskTableFilters
