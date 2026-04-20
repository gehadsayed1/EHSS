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
  Select
} from '@mui/material'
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

  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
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
          sx={{ flex: 1, minWidth: 220 }}
        />

        <FormControl size='small' sx={{ minWidth: 155 }}>
          <InputLabel>{t?.table?.columns?.status}</InputLabel>
          <Select
            label={t?.table?.columns?.status}
            value={filters.status}
            onChange={e => onFiltersChange({ ...filters, status: e.target.value })}
          >
            <MenuItem value=''>{t?.table?.filter?.allStatuses}</MenuItem>
            {statuses.map(s => (
              <MenuItem key={s.status} value={s.status.toString()}>
                {s.statusName}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl size='small' sx={{ minWidth: 165 }}>
          <InputLabel>{t?.table?.columns?.department}</InputLabel>
          <Select
            label={t?.table?.columns?.department}
            value={filters.departmentId}
            onChange={e => onFiltersChange({ ...filters, departmentId: e.target.value })}
          >
            <MenuItem value=''>{t?.table?.filter?.allDepartments}</MenuItem>
            {departments.map(d => (
              <MenuItem key={d.id} value={d.id}>
                {d.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <Tooltip title={t?.common?.refresh}>
          <IconButton onClick={onRefresh} size='small' sx={{ color: 'text.secondary' }}>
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
