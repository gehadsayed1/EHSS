'use client'

import { useState, useEffect } from 'react'
import { Box, TextField, MenuItem, Grid, Button, Collapse, CardContent, Tooltip } from '@mui/material'
import { useDictionary } from '@/contexts/DictionaryContext'
import type { UserType } from '@/services/operations-safety-services/inspections'
import { useDebouncedEffect } from '../hooks/useStableEffect'

// Stable DebouncedInput component - prevents cascading triggers
const DebouncedInput = ({
  value: initialValue,
  onChange,
  debounce = 500,
  ...props
}: {
  value: string | number
  onChange: (value: string | number) => void
  debounce?: number
} & React.ComponentProps<typeof TextField>) => {
  const [value, setValue] = useState(initialValue)

  // Stable effect for initial value sync
  useEffect(() => {
    setValue(initialValue)
  }, [initialValue])

  // Debounced effect to prevent rapid successive calls
  useDebouncedEffect(() => {
    onChange(value)
  }, [value, onChange], debounce)

  return <TextField {...props} value={value} onChange={e => setValue(e.target.value)} size='small' />
}

interface InspectionTableFiltersProps {
  showFilters: boolean
  globalFilter: string
  statusFilter: string
  inspectorIdFilter: string
  fromDate: string
  toDate: string
  inspectors: UserType[]
  langValue: string
  dictionary: any
  
  // Callbacks only - no internal state
  onToggleFilters: () => void
  onGlobalFilterChange: (value: string) => void
  onStatusFilterChange: (value: string) => void
  onInspectorFilterChange: (value: string) => void
  onFromDateChange: (value: string) => void
  onToDateChange: (value: string) => void
  onClearFilters: () => void
}

const InspectionTableFilters = ({
  showFilters,
  globalFilter,
  statusFilter,
  inspectorIdFilter,
  fromDate,
  toDate,
  inspectors,
  langValue,
  dictionary,
  onToggleFilters,
  onGlobalFilterChange,
  onStatusFilterChange,
  onInspectorFilterChange,
  onFromDateChange,
  onToDateChange,
  onClearFilters
}: InspectionTableFiltersProps) => {
  const hasActiveFilters = !!(statusFilter || inspectorIdFilter || fromDate || toDate)

  return (
    <>
      {/* Filter Toggle Button */}
      <div className='flex items-center gap-2'>
        <Tooltip title={langValue === 'ar' ? 'خيارات الفلترة' : 'Filtering Options'}>
          <Button
            variant={showFilters ? 'contained' : 'outlined'}
            color={hasActiveFilters ? 'primary' : 'secondary'}
            onClick={onToggleFilters}
            startIcon={<span className='ri-filter-3-line' style={{ fontSize: 18 }} />}
            size='medium'
          >
            {dictionary['risk'].table.filters}
          </Button>
        </Tooltip>

        {(statusFilter || inspectorIdFilter || fromDate || toDate) && (
          <Button
            variant='text'
            color='error'
            onClick={onClearFilters}
            startIcon={<span className='ri-close-circle-line' style={{ fontSize: 18 }} />}
          >
            مسح
          </Button>
        )}
      </div>

      {/* Collapsible Filter Bar */}
      <Collapse in={showFilters}>
        <CardContent
          sx={{
            bgcolor: 'var(--mui-palette-background-default)',
            mb: 4
          }}
        >
          <Grid container spacing={4} alignItems='flex-end' pt={4}>
            {/* Status Filter */}
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                select
                fullWidth
                label={dictionary['module_2'].inspections['inspection-status']}
                value={statusFilter}
                onChange={e => onStatusFilterChange(e.target.value)}
                size='small'
              >
                <MenuItem value=''>{dictionary['shared'].All || 'الكل'}</MenuItem>
                <MenuItem value='Open'>مفتوح</MenuItem>
                <MenuItem value='Closed'>مغلق</MenuItem>
                <MenuItem value='Pending'>بانتظار التصحيحات</MenuItem>
                <MenuItem value='InProgress'>قيد التنفيذ</MenuItem>
              </TextField>
            </Grid>

            {/* Inspector Filter */}
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                select
                fullWidth
                label={dictionary['module_2'].inspections['inspection-inspector']}
                value={inspectorIdFilter}
                onChange={e => onInspectorFilterChange(e.target.value)}
                size='small'
              >
                <MenuItem value=''>كل المفتشين</MenuItem>
                {inspectors.map(ins => (
                  <MenuItem key={ins.id} value={ins.id}>
                    {ins.fullNameAr}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* From Date Filter */}
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                fullWidth
                label={dictionary['module_2'].critical[42]}
                type='date'
                size='small'
                value={fromDate}
                onChange={e => onFromDateChange(e.target.value)}
                slotProps={{
                  inputLabel: {
                    shrink: true
                  }
                }}
              />
            </Grid>

            {/* To Date Filter */}
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                fullWidth
                label={dictionary['module_2'].critical[43]}
                type='date'
                size='small'
                value={toDate}
                onChange={e => onToDateChange(e.target.value)}
                slotProps={{
                  inputLabel: {
                    shrink: true
                  }
                }}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Collapse>
    </>
  )
}

export default InspectionTableFilters
