'use client'

import { useState, useEffect } from 'react'

import { useParams } from 'next/navigation'

import { format } from 'date-fns'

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

import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { getDepartments } from '@/services/departmentService'
import { getUsersPaged } from '@/services/userService'
import { UNIFIED_SOURCE_TYPES, UNIFIED_TASK_STATUSES, UNIFIED_TASK_SORT_OPTIONS } from '@/views/smss/admin-tasks/constants/unifiedTaskConstants'

interface Props {
  isAdmin?: boolean
  sourceTypes: number[]
  statuses: number[]
  searchKeyword: string
  userId: string
  departmentId: string
  dueDateFrom: string
  dueDateTo: string
  sortBy: string
  sortDescending: boolean
  onSourceTypesChange: (v: number[]) => void
  onStatusesChange: (v: number[]) => void
  onSearchChange: (v: string) => void
  onUserIdChange: (v: string) => void
  onDepartmentIdChange: (v: string) => void
  onDueDateFromChange: (v: string) => void
  onDueDateToChange: (v: string) => void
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
  isAdmin = true,
  sourceTypes,
  statuses,
  searchKeyword,
  userId,
  departmentId,
  dueDateFrom,
  dueDateTo,
  sortBy,
  sortDescending,
  onSourceTypesChange,
  onStatusesChange,
  onSearchChange,
  onUserIdChange,
  onDepartmentIdChange,
  onDueDateFromChange,
  onDueDateToChange,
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

    if (!deptOpen) {
      setDeptLoading(false)

      return
    }

    setDeptLoading(true)
    getDepartments()
      .then(depts => { if (active) setDeptOptions(depts) })
      .catch(() => {})
      .finally(() => { if (active) setDeptLoading(false) })

    return () => { active = false; setDeptLoading(false) }
  }, [deptOpen])

  const selectedDept = deptOptions.find(d => d.id === departmentId) ?? null

  const [userOpen, setUserOpen] = useState(false)
  const [userOptions, setUserOptions] = useState<any[]>([])
  const [userLoading, setUserLoading] = useState(false)

  useEffect(() => {
    let active = true

    if (!userOpen) {
      setUserLoading(false)

      return
    }

    setUserLoading(true)
    getUsersPaged({ pageSize: 100 })
      .then(res => {
        if (active) {
          const seen = new Set<string>()

          const deduped = (res.items || []).filter((u: any) => {
            const key = String(u.id)

            if (seen.has(key)) return false
            seen.add(key)
            
return true
          })

          setUserOptions(deduped.map((u: any) => ({ ...u, id: String(u.id) })))
        }
      })
      .catch(() => {})
      .finally(() => { if (active) setUserLoading(false) })

    return () => { active = false; setUserLoading(false) }
  }, [userOpen])

  // Load user options eagerly on mount if a userId filter is already active
  useEffect(() => {
    if (!userId || userOptions.length > 0) return
    getUsersPaged({ pageSize: 100 })
      .then(res => {
        const seen = new Set<string>()

        const deduped = (res.items || []).filter((u: any) => {
          const key = String(u.id)

          if (seen.has(key)) return false
          seen.add(key)
          
return true
        })

        setUserOptions(deduped.map((u: any) => ({ ...u, id: String(u.id) })))
      })
      .catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId])

  // Load department options eagerly on mount if a departmentId filter is already active
  useEffect(() => {
    if (!departmentId || deptOptions.length > 0) return
    getDepartments()
      .then(depts => setDeptOptions(depts))
      .catch(() => {})
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [departmentId])

  const selectedUser = userOptions.find(u => u.id === userId) ?? null

  const activeFilterCount =
    (sourceTypes.length > 0 ? 1 : 0) +
    (statuses.length > 0 ? 1 : 0) +
    (searchKeyword ? 1 : 0) +
    (isAdmin && userId ? 1 : 0) +
    (isAdmin && departmentId ? 1 : 0) +
    (dueDateFrom ? 1 : 0) +
    (dueDateTo ? 1 : 0)

  const handleClearAll = () => {
    onSourceTypesChange([])
    onStatusesChange([])
    onSearchChange('')
    if (isAdmin) onUserIdChange('')
    if (isAdmin) onDepartmentIdChange('')
    onDueDateFromChange('')
    onDueDateToChange('')
  }

  return (
    <Box
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: '14px',
        bgcolor: 'background.paper',
        overflow: 'hidden',
        boxShadow: theme => `0 2px 12px ${theme.palette.mode === 'dark' ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.04)'}`
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 3,
          py: 1.5,
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: 'action.hover'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <Box
            sx={{
              width: 28,
              height: 28,
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: 'primary.lighter',
              color: 'primary.main'
            }}
          >
            <i className='ri-filter-3-line' style={{ fontSize: 15 }} />
          </Box>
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
              sx={{
                height: 18,
                fontSize: '0.7rem',
                fontWeight: 700,
                '& .MuiChip-label': { px: 0.75 }
              }}
            />
          )}
        </Box>
        {activeFilterCount > 0 && (
          <Box
            component='button'
            onClick={handleClearAll}
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.5,
              border: 'none',
              bgcolor: 'transparent',
              cursor: 'pointer',
              color: 'error.main',
              fontSize: '0.75rem',
              fontWeight: 600,
              lineHeight: 1,
              p: 0.5,
              borderRadius: '6px',
              transition: 'background 0.15s',
              '&:hover': { bgcolor: 'error.lighter' }
            }}
          >
            <i className='ri-close-circle-line' style={{ fontSize: 14 }} />
            {isAr ? 'مسح الكل' : 'Clear all'}
          </Box>
        )}
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, px: 3, py: 2 }}>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Box sx={{ flex: { xs: '1 1 100%', sm: 2 }, minWidth: 220 }}>
            <TextField
              size='small'
              fullWidth
              placeholder={isAr ? 'ابحث بكلمة مفتاحية...' : 'Search by keyword…'}
              value={searchKeyword}
              onChange={e => onSearchChange(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position='start'>
                    <i className='ri-search-line' style={{ fontSize: 15, opacity: 0.5 }} />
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
        </Box>

        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'flex-start' }}>
          <Box sx={{ flex: '1 1 200px', minWidth: 200 }}>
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
              renderInput={params => {
                const label = `${isAr ? 'مصدر المهمة' : 'Source Type'} ${isAr ? '(متعدد)' : '(Multi)'}`

                return (
                  <TextField
                    {...params}
                    placeholder={label}
                    label={label}
                    InputLabelProps={{ shrink: sourceTypes.length > 0 }}
                    sx={makeFieldSx(sourceTypes.length > 0)}
                  />
                )
              }}
            />
          </Box>

          <Box sx={{ flex: '1 1 160px', minWidth: 160 }}>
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
              renderInput={params => {
                const label = `${isAr ? 'الحالة' : 'Status'} ${isAr ? '(متعدد)' : '(Multi)'}`

                return (
                  <TextField
                    {...params}
                    placeholder={label}
                    label={label}
                    InputLabelProps={{ shrink: statuses.length > 0 }}
                    sx={makeFieldSx(statuses.length > 0)}
                  />
                )
              }}
            />
          </Box>

          {isAdmin && (
            <Box sx={{ flex: '1 1 180px', minWidth: 180 }}>
              <Autocomplete
                size='small'
                options={userOptions}
                loading={userLoading}
                open={userOpen}
                onOpen={() => setUserOpen(true)}
                onClose={() => setUserOpen(false)}
                value={selectedUser}
                getOptionLabel={o => (isAr ? o.fullNameAr || o.fullName : o.fullName) ?? ''}
                getOptionKey={(o) => o.id}
                isOptionEqualToValue={(o, v) => o.id === v?.id}
                onChange={(_, v) => onUserIdChange(v?.id ?? '')}
                renderInput={params => {
                  const label = isAr ? 'المستخدم' : 'User'

                  return (
                    <TextField
                      {...params}
                      placeholder={label}
                      label={label}
                      InputLabelProps={{ shrink: !!userId }}
                      InputProps={{
                        ...params.InputProps,
                        endAdornment: (
                          <>
                            {userLoading ? <CircularProgress size={16} /> : selectedUser && (
                              <IconButton size='small' onClick={() => onUserIdChange('')} edge='end' sx={{ p: 0.25 }}>
                                <i className='ri-close-line' style={{ fontSize: 14 }} />
                              </IconButton>
                            )}
                            {params.InputProps.endAdornment}
                          </>
                        )
                      }}
                      sx={makeFieldSx(!!userId)}
                    />
                  )
                }}
              />
            </Box>
          )}

          {isAdmin && (
            <Box sx={{ flex: '1 1 180px', minWidth: 180 }}>
              <Autocomplete
                size='small'
                options={deptOptions}
                loading={deptLoading}
                open={deptOpen}
                onOpen={() => setDeptOpen(true)}
                onClose={() => setDeptOpen(false)}
                value={selectedDept}
                getOptionLabel={o => (isAr ? o.nameAr || o.name : o.name) ?? ''}
                getOptionKey={(o) => o.id}
                isOptionEqualToValue={(o, v) => o.id === v?.id}
                onChange={(_, v) => onDepartmentIdChange(v?.id ?? '')}
                renderInput={params => {
                  const label = isAr ? 'القسم' : 'Department'

                  return (
                    <TextField
                      {...params}
                      placeholder={label}
                      label={label}
                      InputLabelProps={{ shrink: !!departmentId }}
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
                  )
                }}
              />
            </Box>
          )}

          {/* Date Range */}
          <Box sx={{ width: '100%' }}>
            <Typography
              variant='caption'
              fontWeight={700}
              color='text.secondary'
              sx={{ display: 'block', mb: 1, ml: 0.5 }}
            >
              {isAr ? 'نطاق تاريخ الاستحقاق' : 'Due Date Range'}
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <Box sx={{ flex: '0 0 170px' }}>
                <AppReactDatepicker
                  selected={dueDateFrom ? new Date(dueDateFrom) : null}
                  onChange={(date: Date | null) => onDueDateFromChange(date ? format(date, 'yyyy-MM-dd') : '')}
                  placeholderText={isAr ? 'من تاريخ' : 'From Date'}
                  customInput={
                    <TextField
                      fullWidth
                      size='small'
                      autoComplete='off'
                      suppressHydrationWarning
                      inputProps={{ suppressHydrationWarning: true }}
                      sx={makeFieldSx(!!dueDateFrom)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position='start'>
                            <i className='ri-calendar-event-line' style={{ fontSize: 15, opacity: 0.5 }} />
                          </InputAdornment>
                        )
                      }}
                    />
                  }
                />
              </Box>
              <Box sx={{ flex: '0 0 170px' }}>
                <AppReactDatepicker
                  selected={dueDateTo ? new Date(dueDateTo) : null}
                  onChange={(date: Date | null) => onDueDateToChange(date ? format(date, 'yyyy-MM-dd') : '')}
                  placeholderText={isAr ? 'إلى تاريخ' : 'To Date'}
                  customInput={
                    <TextField
                      fullWidth
                      size='small'
                      autoComplete='off'
                      suppressHydrationWarning
                      inputProps={{ suppressHydrationWarning: true }}
                      sx={makeFieldSx(!!dueDateTo)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position='start'>
                            <i className='ri-calendar-event-line' style={{ fontSize: 15, opacity: 0.5 }} />
                          </InputAdornment>
                        )
                      }}
                    />
                  }
                />
              </Box>
            </Box>
          </Box>
        </Box>
      </Box>

      {activeFilterCount > 0 && (
        <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap', px: 3, py: 1.5, borderTop: '1px solid', borderColor: 'divider' }}>
          {sourceTypes.map(v => {
            const cfg = UNIFIED_SOURCE_TYPES[v]

            return (
              <Chip
                key={`src-${v}`}
                label={isAr ? cfg?.labelAr : cfg?.labelEn}
                onDelete={() => onSourceTypesChange(sourceTypes.filter(s => s !== v))}
                size='small'
                icon={<i className={cfg?.icon} style={{ fontSize: 12 }} />}
                sx={{
                  height: 22,
                  borderRadius: '6px',
                  fontWeight: 600,
                  fontSize: '0.65rem',
                  bgcolor: cfg?.color ? `${cfg.color}14` : 'action.selected',
                  color: cfg?.color ?? 'text.secondary',
                  '& .MuiChip-deleteIcon': { fontSize: 12, color: 'inherit', opacity: 0.55, mr: '2px !important' },
                  '& .MuiChip-icon': { ml: '4px !important' }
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
                sx={{ height: 22, borderRadius: '6px', fontWeight: 600, fontSize: '0.65rem' }}
              />
            )
          })}
          {searchKeyword && (
            <Chip
              key='search'
              label={`"${searchKeyword}"`}
              onDelete={() => onSearchChange('')}
              size='small'
              variant='outlined'
              color='warning'
              sx={{ height: 22, borderRadius: '6px', fontWeight: 600, fontSize: '0.65rem' }}
            />
          )}
          {isAdmin && userId && (
            <Chip
              key='user'
              label={isAr ? selectedUser?.fullNameAr || selectedUser?.fullName || userId : selectedUser?.fullName || userId}
              onDelete={() => onUserIdChange('')}
              size='small'
              variant='outlined'
              color='info'
              sx={{ height: 22, borderRadius: '6px', fontWeight: 600, fontSize: '0.65rem' }}
            />
          )}
          {isAdmin && departmentId && selectedDept && (
            <Chip
              key='dept'
              label={isAr ? selectedDept.nameAr || selectedDept.name : selectedDept.name}
              onDelete={() => onDepartmentIdChange('')}
              size='small'
              variant='outlined'
              color='info'
              sx={{ height: 22, borderRadius: '6px', fontWeight: 600, fontSize: '0.65rem' }}
            />
          )}
        </Box>
      )}

      <Box
        sx={{
          display: 'flex',
          gap: 2,
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: { xs: 'flex-start', sm: 'flex-end' },
          px: 3,
          py: 1.5,
          borderTop: '1px solid',
          borderColor: 'divider',
          bgcolor: 'action.hover'
        }}
      >
        <Typography variant='caption' color='text.disabled' fontWeight={600} sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>
          {isAr ? 'ترتيب' : 'Sort'}
        </Typography>

        <Box sx={{ width: 140 }}>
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
                  {isAr ? opt.labelAr : opt.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        <Box sx={{ width: 120 }}>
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
              <MenuItem value='asc'>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <i className='ri-arrow-up-line' style={{ fontSize: 14 }} />
                  {isAr ? 'تصاعدي' : 'Asc'}
                </Box>
              </MenuItem>
              <MenuItem value='desc'>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <i className='ri-arrow-down-line' style={{ fontSize: 14 }} />
                  {isAr ? 'تنازلي' : 'Desc'}
                </Box>
              </MenuItem>
            </Select>
          </FormControl>
        </Box>
      </Box>
    </Box>
  )
}

export default AdminTaskFilters