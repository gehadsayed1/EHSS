'use client'

import { useParams } from 'next/navigation'
import { useState, useEffect } from 'react'

import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import FormControl from '@mui/material/FormControl'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import InputLabel from '@mui/material/InputLabel'
import MenuItem from '@mui/material/MenuItem'
import Select from '@mui/material/Select'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import Autocomplete from '@mui/material/Autocomplete'

import UserAutocomplete from '@/components/ssmsComponents/UserAutocomplete'
import { getDepartments } from '@/services/departmentService'
import { UNIFIED_SOURCE_TYPES, UNIFIED_TASK_STATUSES, UNIFIED_TASK_SORT_OPTIONS } from '@/views/smss/admin-tasks/constants/unifiedTaskConstants'

interface Props {
  sourceTypes: number[]
  statuses: number[]
  searchKeyword: string
  userId: string
  departmentId: string
  sortBy: string
  sortDescending: boolean
  onSourceTypesChange: (v: number[]) => void
  onStatusesChange: (v: number[]) => void
  onSearchChange: (v: string) => void
  onUserIdChange: (v: string) => void
  onDepartmentIdChange: (v: string) => void
  onSortByChange: (v: string) => void
  onSortDescendingChange: (v: boolean) => void
}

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

const AdminTaskFilters = ({
  sourceTypes,
  statuses,
  searchKeyword,
  userId,
  departmentId,
  sortBy,
  sortDescending,
  onSourceTypesChange,
  onStatusesChange,
  onSearchChange,
  onUserIdChange,
  onDepartmentIdChange,
  onSortByChange,
  onSortDescendingChange
}: Props) => {
  const { lang } = useParams() as { lang: string }
  const isAr = lang === 'ar'

  const sourceOptions = Object.entries(UNIFIED_SOURCE_TYPES).map(([key, cfg]) => ({
    value: Number(key),
    label: isAr ? cfg.labelAr : cfg.labelEn,
    color: cfg.color,
    icon: cfg.icon
  }))

  const statusOptions = Object.entries(UNIFIED_TASK_STATUSES).map(([key, cfg]) => ({
    value: Number(key),
    label: isAr ? cfg.labelAr : cfg.labelEn,
    color: cfg.color
  }))

  const selectedSourceOptions = sourceOptions.filter(o => sourceTypes.includes(o.value))
  const selectedStatusOptions = statusOptions.filter(o => statuses.includes(o.value))

  const [deptOpen, setDeptOpen] = useState(false)
  const [deptOptions, setDeptOptions] = useState<any[]>([])
  const [deptLoading, setDeptLoading] = useState(false)

  useEffect(() => {
    let active = true

    if (!deptOpen) return

    setDeptLoading(true)
    getDepartments()
      .then(depts => { if (active) setDeptOptions(depts) })
      .catch(() => {})
      .finally(() => { if (active) setDeptLoading(false) })

    return () => { active = false }
  }, [deptOpen])

  const selectedDept = deptOptions.find(d => d.id === departmentId) ?? null

  const activeFilterCount =
    (sourceTypes.length > 0 ? 1 : 0) +
    (statuses.length > 0 ? 1 : 0) +
    (searchKeyword ? 1 : 0) +
    (userId ? 1 : 0) +
    (departmentId ? 1 : 0)

  const handleClearAll = () => {
    onSourceTypesChange([])
    onStatusesChange([])
    onSearchChange('')
    onUserIdChange('')
    onDepartmentIdChange('')
  }

  const sourceInputLabel = isAr ? 'مصدر المهمة' : 'Source Type'
  const statusInputLabel = isAr ? 'الحالة' : 'Status'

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
            {isAr ? 'تصفية' : 'Filters'}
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
        {activeFilterCount > 0 && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Chip
              label={isAr ? 'مسح الكل' : 'Clear all'}
              size='small'
              onDelete={handleClearAll}
              deleteIcon={<i className='ri-close-line' style={{ fontSize: 12 }} />}
              sx={{
                height: 22,
                fontSize: '0.7rem',
                fontWeight: 600,
                color: 'error.main',
                bgcolor: 'error.lighter',
                '& .MuiChip-deleteIcon': { fontSize: 14, color: 'error.main', ml: 0.25 },
                '&:hover': { bgcolor: 'error.light', color: 'error.dark' }
              }}
            />
          </Box>
        )}
      </Box>

      <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-end', flexWrap: 'wrap', px: 2.5, py: 2 }}>
        <Box sx={{ flex: 1, minWidth: 200 }}>
          <TextField
            size='small'
            fullWidth
            placeholder={isAr ? 'بحث...' : 'Search tasks…'}
            value={searchKeyword}
            onChange={e => onSearchChange(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position='start'>
                  <i className='ri-search-line' style={{ fontSize: 15, opacity: 0.45 }} />
                </InputAdornment>
              ),
              endAdornment: searchKeyword ? (
                <InputAdornment position='end'>
                  <IconButton size='small' onClick={() => onSearchChange('')} edge='end' sx={{ p: 0.25 }}>
                    <i className='ri-close-line' style={{ fontSize: 14 }} />
                  </IconButton>
                </InputAdornment>
              ) : undefined
            }}
            sx={makeFieldSx(!!searchKeyword)}
          />
        </Box>

        <Box sx={{ minWidth: 220 }}>
          <Autocomplete
            multiple
            size='small'
            options={sourceOptions}
            getOptionLabel={o => o.label}
            isOptionEqualToValue={(o, v) => o.value === v.value}
            value={selectedSourceOptions}
            onChange={(_, v) => onSourceTypesChange(v.map(o => o.value))}
            disableCloseOnSelect
            renderTags={() => null}
            renderOption={(props, o, { selected }) => {
              const { key, ...rest } = props

              return (
                <Box
                  key={key}
                  component='li'
                  {...rest}
                  sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: '6px !important' }}
                >
                  <i className={o.icon} style={{ fontSize: 16, color: o.color }} />
                  <Typography variant='body2' fontWeight={500} sx={{ flex: 1 }}>
                    {o.label}
                  </Typography>
                  {selected && (
                    <i className='ri-check-line' style={{ fontSize: 16, color: 'primary.main', opacity: 0.7 }} />
                  )}
                </Box>
              )
            }}
            renderInput={params => (
              <TextField
                {...params}
                placeholder={sourceInputLabel}
                label={sourceInputLabel}
                InputLabelProps={{ shrink: sourceTypes.length > 0 }}
                sx={makeFieldSx(sourceTypes.length > 0)}
              />
            )}
          />
        </Box>

        <Box sx={{ minWidth: 180 }}>
          <Autocomplete
            multiple
            size='small'
            options={statusOptions}
            getOptionLabel={o => o.label}
            isOptionEqualToValue={(o, v) => o.value === v.value}
            value={selectedStatusOptions}
            onChange={(_, v) => onStatusesChange(v.map(o => o.value))}
            disableCloseOnSelect
            renderTags={() => null}
            renderOption={(props, o, { selected }) => {
              const { key, ...rest } = props

              return (
                <Box
                  key={key}
                  component='li'
                  {...rest}
                  sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: '6px !important' }}
                >
                  <Box
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      bgcolor: `${o.color}.main`
                    }}
                  />
                  <Typography variant='body2' fontWeight={500} sx={{ flex: 1 }}>
                    {o.label}
                  </Typography>
                  {selected && (
                    <i className='ri-check-line' style={{ fontSize: 16, color: 'primary.main', opacity: 0.7 }} />
                  )}
                </Box>
              )
            }}
            renderInput={params => (
              <TextField
                {...params}
                placeholder={statusInputLabel}
                label={statusInputLabel}
                InputLabelProps={{ shrink: statuses.length > 0 }}
                sx={makeFieldSx(statuses.length > 0)}
              />
            )}
          />
        </Box>

        <Box sx={{ minWidth: 200 }}>
          <UserAutocomplete
            label={isAr ? 'المستخدم' : 'User'}
            value={userId}
            onChange={(v: any) => onUserIdChange(v?.id ?? '')}
            hideAddButton
            sx={makeFieldSx(!!userId)}
          />
        </Box>

        <Box sx={{ minWidth: 200 }}>
          <Autocomplete
            size='small'
            options={deptOptions}
            loading={deptLoading}
            open={deptOpen}
            onOpen={() => setDeptOpen(true)}
            onClose={() => setDeptOpen(false)}
            value={selectedDept}
            getOptionLabel={o => (isAr ? o.nameAr || o.name : o.name) ?? ''}
            isOptionEqualToValue={(o, v) => o.id === v?.id}
            onChange={(_, v) => onDepartmentIdChange(v?.id ?? '')}
            renderInput={params => (
              <TextField
                {...params}
                placeholder={isAr ? 'القسم' : 'Department'}
                label={isAr ? 'القسم' : 'Department'}
                InputProps={{
                  ...params.InputProps,
                  endAdornment: (
                    <>
                      {deptLoading ? <CircularProgress size={16} /> : selectedDept && (
                        <IconButton size='small' onClick={() => onDepartmentIdChange('')} edge='end' sx={{ p: 0.25 }}>
                          <i className='ri-close-line' style={{ fontSize: 14 }} />
                        </IconButton>
                      )}
                      {params.InputProps.endAdornment}
                    </>
                  )
                }}
                sx={makeFieldSx(!!departmentId)}
              />
            )}
          />
        </Box>

        <Box sx={{ minWidth: 130 }}>
          <FormControl size='small' fullWidth>
            <InputLabel>{isAr ? 'ترتيب حسب' : 'Sort By'}</InputLabel>
            <Select
              value={sortBy}
              label={isAr ? 'ترتيب حسب' : 'Sort By'}
              onChange={e => onSortByChange(e.target.value)}
              sx={{
                borderRadius: '10px',
                height: INPUT_HEIGHT,
                '& .MuiOutlinedInput-input': { fontSize: '0.875rem', py: 0 }
              }}
            >
              {UNIFIED_TASK_SORT_OPTIONS.map(opt => (
                <MenuItem key={opt.value} value={opt.value}>
                  {opt.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        <Box sx={{ minWidth: 100 }}>
          <FormControl size='small' fullWidth>
            <InputLabel>{isAr ? 'الترتيب' : 'Order'}</InputLabel>
            <Select
              value={sortDescending ? 'desc' : 'asc'}
              label={isAr ? 'الترتيب' : 'Order'}
              onChange={e => onSortDescendingChange(e.target.value === 'desc')}
              sx={{
                borderRadius: '10px',
                height: INPUT_HEIGHT,
                '& .MuiOutlinedInput-input': { fontSize: '0.875rem', py: 0 }
              }}
            >
              <MenuItem value='asc'>{isAr ? 'تصاعدي' : 'Ascending'}</MenuItem>
              <MenuItem value='desc'>{isAr ? 'تنازلي' : 'Descending'}</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Box>

      {activeFilterCount > 0 && (
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', px: 2.5, pb: 1.5, pt: 0 }}>
          {sourceTypes.map(v => {
            const cfg = UNIFIED_SOURCE_TYPES[v]

            return (
              <Chip
                key={`src-${v}`}
                label={isAr ? cfg?.labelAr : cfg?.labelEn}
                onDelete={() => onSourceTypesChange(sourceTypes.filter(s => s !== v))}
                size='small'
                icon={<i className={cfg?.icon} style={{ fontSize: 13 }} />}
                sx={{
                  height: 24,
                  borderRadius: '6px',
                  fontWeight: 600,
                  fontSize: '0.7rem',
                  bgcolor: cfg?.color ? `${cfg.color}18` : 'action.selected',
                  color: cfg?.color ?? 'text.secondary',
                  '& .MuiChip-deleteIcon': { fontSize: 14, color: 'inherit', opacity: 0.6 }
                }}
              />
            )
          })}
          {statuses.map(v => {
            const cfg = UNIFIED_TASK_STATUSES[v]

            return (
              <Chip
                key={`st-${v}`}
                label={isAr ? cfg?.labelAr : cfg?.labelEn}
                onDelete={() => onStatusesChange(statuses.filter(s => s !== v))}
                size='small'
                variant='outlined'
                color={cfg?.color}
                sx={{
                  height: 24,
                  borderRadius: '6px',
                  fontWeight: 600,
                  fontSize: '0.7rem'
                }}
              />
            )
          })}
          {searchKeyword && (
            <Chip
              key='search'
              label={`${isAr ? 'بحث' : 'Search'}: "${searchKeyword}"`}
              onDelete={() => onSearchChange('')}
              size='small'
              variant='outlined'
              color='warning'
              sx={{
                height: 24,
                borderRadius: '6px',
                fontWeight: 600,
                fontSize: '0.7rem'
              }}
            />
          )}
          {userId && (
            <Chip
              key='user'
              label={`${isAr ? 'مستخدم' : 'User'}: ${userId}`}
              onDelete={() => onUserIdChange('')}
              size='small'
              variant='outlined'
              color='info'
              sx={{
                height: 24,
                borderRadius: '6px',
                fontWeight: 600,
                fontSize: '0.7rem'
              }}
            />
          )}
          {departmentId && (
            <Chip
              key='dept'
              label={`${isAr ? 'قسم' : 'Dept'}: ${selectedDept ? (isAr ? selectedDept.nameAr || selectedDept.name : selectedDept.name) : departmentId}`}
              onDelete={() => onDepartmentIdChange('')}
              size='small'
              variant='outlined'
              color='info'
              sx={{
                height: 24,
                borderRadius: '6px',
                fontWeight: 600,
                fontSize: '0.7rem'
              }}
            />
          )}
        </Box>
      )}
    </Box>
  )
}

export default AdminTaskFilters