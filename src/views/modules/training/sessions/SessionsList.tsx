'use client'

import { useState, useMemo, useEffect, useRef, useCallback } from 'react'

import { useParams, useRouter } from 'next/navigation'

import {
  Typography,
  Button,
  TablePagination,
  IconButton,
  Box,
  Chip,
  TextField,
  InputAdornment,
  MenuItem,
  Tooltip,
  Autocomplete
} from '@mui/material'
import type { TextFieldProps } from '@mui/material/TextField'
import { createColumnHelper, getCoreRowModel, useReactTable, getFilteredRowModel } from '@tanstack/react-table'
import type { FilterFn } from '@tanstack/react-table'
import { rankItem } from '@tanstack/match-sorter-utils'
import type { RankingInfo } from '@tanstack/match-sorter-utils'

import { toast } from 'react-hot-toast'

import DeleteConfirmDialog from '@/components/dialogs/DeleteConfirmDialog'
import SessionFormDrawer from './SessionFormDrawer'

import { useDictionary } from '@/contexts/DictionaryContext'
import { useTrainingSessions } from '@/hooks/useTrainingSessions'
import {
  fetchPlanLookupForSessions,
  fetchProgramLookupForSessions,
  fetchEmployeeLookupForSessions,
  type ProgramLookupItem
} from '@/services/training/sessionLookups'
import { deleteSession } from '@/services/training/sessions'
import { getSessionTrainerDisplayName, type TrainingSession } from '@/types/training'
import SharedTable from '@/components/table/SharedTable'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import ExportButton from '@/components/shared/ExportButton'
import { sessionExportColumns } from '@/utils/exportColumns'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value)

  addMeta({ itemRank })

  return itemRank.passed
}

const columnHelper = createColumnHelper<TrainingSession>()

const DebouncedInput = ({
  value: initialValue,
  onChange,
  debounce = 500,
  slotProps: slotPropsProp,
  inputProps,
  ...rest
}: {
  value: string | number
  onChange: (value: string | number) => void
  debounce?: number
} & Omit<TextFieldProps, 'onChange'>) => {
  const [value, setValue] = useState(initialValue)
  const onChangeRef = useRef(onChange)

  useEffect(() => {
    onChangeRef.current = onChange
  })

  useEffect(() => {
    setValue(initialValue)
  }, [initialValue])

  const hasMounted = useRef(false)

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true

return
    }

    const timeout = setTimeout(() => {
      onChangeRef.current(value)
    }, debounce)

    return () => clearTimeout(timeout)
  }, [value, debounce])

  const htmlSlot =
    slotPropsProp && typeof slotPropsProp.htmlInput === 'object' && slotPropsProp.htmlInput !== null
      ? slotPropsProp.htmlInput
      : {}

  return (
    <TextField
      {...rest}
      value={value}
      onChange={e => setValue(e.target.value)}
      size='small'
      suppressHydrationWarning
      slotProps={{
        ...slotPropsProp,
        htmlInput: {
          ...htmlSlot,
          ...(inputProps || {}),
          suppressHydrationWarning: true
        }
      }}
    />
  )
}

const SessionsList = () => {
  const { lang: locale } = useParams()
  const router = useRouter()
  const dictionary = useDictionary()
  const t = (dictionary as any)?.training?.sessions || {}
  const shared = (dictionary as any)?.shared || {}

  const {
    data,
    loading,
    params,
    setParams,
    meta,
    refresh
  } = useTrainingSessions({
    page: 1,
    pageSize: 10,
    searchTerm: '',
    status: '',
    programId: undefined,
    planId: undefined,
    employeeId: undefined
  })

  const [programOptions, setProgramOptions] = useState<ProgramLookupItem[]>([])
  const [planOptions, setPlanOptions] = useState<ProgramLookupItem[]>([])
  const [employeeOptions, setEmployeeOptions] = useState<ProgramLookupItem[]>([])
  const [lookupsLoading, setLookupsLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        setLookupsLoading(true)
        const [progs, plans, emps] = await Promise.all([
          fetchProgramLookupForSessions(),
          fetchPlanLookupForSessions(),
          fetchEmployeeLookupForSessions()
        ])
        if (!cancelled) {
          setProgramOptions(progs)
          setPlanOptions(plans)
          setEmployeeOptions(emps)
        }
      } catch (e) {
        console.error(e)
        if (!cancelled) toast.error(t.filtersLoadFailed || shared.messages?.error || 'Failed to load filters')
      } finally {
        if (!cancelled) setLookupsLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [shared.messages?.error, t.filtersLoadFailed])

  const lookupLabel = useCallback(
    (row: ProgramLookupItem) => {
      if (locale === 'ar' && row.nameAr?.trim()) return row.nameAr.trim()
      if (row.name?.trim()) return row.name.trim()
      return row.label?.trim() || ''
    },
    [locale]
  )

  /** Lookup rows must never show raw GUID as visible label. */
  const lookupOptionLabel = useCallback(
    (row: ProgramLookupItem) => {
      const text = lookupLabel(row)
      if (text && text !== row.id) return text
      return t.lookupNoName || ''
    },
    [lookupLabel, t.lookupNoName]
  )

  const statusChipDisplay = useCallback(
    (status: string | number) => {
      const s = String(status).toLowerCase()
      if (s === '0' || s === 'planned')
        return { label: t.statusPlanned || 'Planned', color: 'warning' as const, icon: '🟡' }
      if (s === '1' || s === 'in_progress' || s === 'inprogress' || s === 'in progress')
        return { label: t.statusInProgress || 'In progress', color: 'info' as const, icon: '🔵' }
      if (s === '2' || s === 'completed')
        return { label: t.statusCompleted || 'Completed', color: 'success' as const, icon: '✅' }
      if (s === '3' || s === 'cancelled')
        return { label: t.statusCancelled || 'Cancelled', color: 'default' as const, icon: '⚫' }
      return { label: String(status), color: 'default' as const, icon: '' }
    },
    [t]
  )

  // Delete Dialog State
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [sessionToDelete, setSessionToDelete] = useState<TrainingSession | null>(null)
  const [deleting, setDeleting] = useState(false)

  // Add / Edit Session Drawer
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null)

  const handleDeleteClick = useCallback((session: TrainingSession) => {
    setSessionToDelete(session)
    setDeleteDialogOpen(true)
  }, [])

  const handleConfirmDelete = useCallback(async () => {
    if (!sessionToDelete) return

    try {
      setDeleting(true)
      await deleteSession(sessionToDelete.id)
      toast.success(shared.deleteSuccess || 'Session deleted successfully')
      setDeleteDialogOpen(false)
      setSessionToDelete(null)
      refresh()
    } catch (error) {
      console.error(error)
      toast.error(shared.deleteFailed || 'Failed to delete session')
    } finally {
      setDeleting(false)
    }
  }, [sessionToDelete, refresh, shared.deleteSuccess, shared.deleteFailed])

  const openCreateDrawer = useCallback(() => {
    setEditingSessionId(null)
    setDrawerOpen(true)
  }, [])

  const openEditDrawer = useCallback((session: TrainingSession) => {
    setEditingSessionId(session.id)
    setDrawerOpen(true)
  }, [])

  const closeDrawer = useCallback(() => {
    setDrawerOpen(false)
    setEditingSessionId(null)
  }, [])

  const columns = useMemo(() => [
    columnHelper.accessor('sessionNumber', {
      header: t.hdrCode || t.sessionCode || (locale === 'ar' ? 'رمز الجلسة' : 'Code'),
      cell: info => <Typography variant='body2'>{info.getValue() || '—'}</Typography>
    }),
    columnHelper.accessor('programName', {
      header: t.hdrProgram || t.program || (locale === 'ar' ? 'البرنامج' : 'Program'),
      cell: info => {
        const row = info.row.original
        const raw = locale === 'ar' ? row.programNameAr : row.programName
        const name = raw?.trim() || '—'


return <Typography color='text.primary' sx={{ fontWeight: 500 }}>{name}</Typography>
      }
    }),
    columnHelper.display({
      id: 'trainer',
      header: t.trainer || 'Trainer',
      cell: info => {
        const name = getSessionTrainerDisplayName(info.row.original, String(locale))


return <Typography variant='body2'>{name || '—'}</Typography>
      }
    }),
    columnHelper.accessor('startDate', {
      header: t.hdrStartDate || t.startDate || 'Start date',
      cell: info => <Typography variant='body2'>{new Date(info.getValue()).toLocaleDateString()}</Typography>
    }),
    columnHelper.accessor('status', {
      header: t.hdrStatus || t.status || 'Status',
      cell: info => {
        const display = statusChipDisplay(info.getValue() as string | number)


return (
          <Chip
            label={`${display.icon} ${display.label}`}
            size='small'
            color={display.color as any}
            variant='tonal'
            sx={{ fontWeight: 600 }}
          />
        )
      }
    }),
    columnHelper.display({
      id: 'attendees',
      header: t.hdrAttendees || t.attendees || (locale === 'ar' ? 'الحضور' : 'Attendees'),
      cell: info => {
        const row = info.row.original
        const actual = row.actualParticipants ?? row.attendeesCount ?? 0
        const planned = row.plannedParticipants ?? row.capacity ?? 0

        return (
          <Typography variant='body2'>
            {actual} / {planned}
          </Typography>
        )
      }
    }),
    columnHelper.display({
      id: 'actions',
      header: t.hdrActions || shared.actions || (locale === 'ar' ? 'الإجراءات' : 'Actions'),
      cell: info => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <PermissionGate permission={PERMISSIONS.TRAINING_SESSIONS.VIEW}>
            <Tooltip title={shared.view || 'View'}>
              <IconButton
                size='small'
                onClick={() => router.push(`/${locale}/training/sessions/${info.row.original.id}`)}
              >
                <i className='ri-eye-line' />
              </IconButton>
            </Tooltip>
          </PermissionGate>
          <PermissionGate permission={PERMISSIONS.TRAINING_SESSIONS.EDIT}>
            <Tooltip title={shared.edit || 'Edit'}>
              <IconButton size='small' onClick={() => openEditDrawer(info.row.original)}>
                <i className='ri-edit-box-line' />
              </IconButton>
            </Tooltip>
          </PermissionGate>
          <PermissionGate permission={PERMISSIONS.TRAINING_SESSIONS.DELETE}>
            <Tooltip title={shared.delete || 'Delete'}>
              <IconButton size='small' color='error' onClick={() => handleDeleteClick(info.row.original)}>
                <i className='ri-delete-bin-7-line' />
              </IconButton>
            </Tooltip>
          </PermissionGate>
        </Box>
      )
    })
  ], [t, locale, shared, router, openEditDrawer, handleDeleteClick, statusChipDisplay])

  const table = useReactTable({
    data,
    columns,
    filterFns: {
      fuzzy: fuzzyFilter
    },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    manualPagination: true
  })

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 4,
          flexWrap: 'wrap',
          gap: 2
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <i className='ri-calendar-event-line' style={{ fontSize: 32, color: 'var(--mui-palette-primary-main)' }} />
          <Box>
            <Typography variant='h3' sx={{ fontWeight: 800, mb: 0.5 }}>
              {t.title || 'Training Sessions'}
            </Typography>
            <Typography variant='body2' sx={{ color: 'text.secondary' }}>
              {t.list || shared.list || 'Sessions list'}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Search & filters — single row (scroll on narrow screens) */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'row',
          flexWrap: 'nowrap',
          alignItems: 'flex-end',
          gap: 2,
          mb: 6,
          width: '100%',
          overflowX: 'auto',
          pb: 0.5,
          scrollbarWidth: 'thin'
        }}
      >
        <DebouncedInput
          placeholder={t.searchPlaceholder || `${shared.Search || 'Search'}…`}
          value={params.searchTerm || ''}
          onChange={value => setParams(prev => ({ ...prev, searchTerm: String(value), page: 1 }))}
          InputProps={{
            startAdornment: (
              <InputAdornment position='start'>
                <i className='ri-search-line' style={{ color: 'var(--mui-palette-primary-main)', fontSize: 20, marginBottom: '7px' }} />
              </InputAdornment>
            )
          }}
          sx={{
            flex: '1 1 250px',
            minWidth: 250,
            maxWidth: 350,
            '& .MuiOutlinedInput-root': {
              borderRadius: '8px',
              bgcolor: 'action.hover'
            }
          }}
        />

        {/* ── Program Autocomplete ── */}
        <Autocomplete
          size='small'
          disabled={lookupsLoading}
          options={programOptions}
          getOptionLabel={opt => lookupOptionLabel(opt)}
          isOptionEqualToValue={(opt, val) => opt.id === val.id}
          value={programOptions.find(p => p.id === params.programId) ?? null}
          onChange={(_, newVal) =>
            setParams(prev => ({ ...prev, programId: newVal?.id || undefined, page: 1 }))
          }
          sx={{
            flex: '0 0 auto',
            minWidth: 250,
            '& .MuiOutlinedInput-root': {
              borderRadius: '8px',
              bgcolor: 'action.hover',
              '& fieldset': { border: 'none' }
            }
          }}
          renderInput={inputParams => (
            <TextField
              {...inputParams}
              label={t.filterLabelProgram || t.program || (locale === 'ar' ? 'البرنامج' : 'Program')}
              suppressHydrationWarning
            />
          )}
          noOptionsText={locale === 'ar' ? 'لا توجد نتائج' : 'No options'}
          clearText={locale === 'ar' ? 'مسح' : 'Clear'}
          openText={locale === 'ar' ? 'فتح' : 'Open'}
          closeText={locale === 'ar' ? 'إغلاق' : 'Close'}
        />

        {/* ── Plan Autocomplete ── */}
        <Autocomplete
          size='small'
          disabled={lookupsLoading}
          options={planOptions}
          getOptionLabel={opt => lookupOptionLabel(opt)}
          isOptionEqualToValue={(opt, val) => opt.id === val.id}
          value={planOptions.find(p => p.id === params.planId) ?? null}
          onChange={(_, newVal) =>
            setParams(prev => ({ ...prev, planId: newVal?.id || undefined, page: 1 }))
          }
          sx={{
            flex: '0 0 auto',
            minWidth: 250,
            '& .MuiOutlinedInput-root': {
              borderRadius: '8px',
              bgcolor: 'action.hover',
              '& fieldset': { border: 'none' }
            }
          }}
          renderInput={inputParams => (
            <TextField
              {...inputParams}
              label={t.filterLabelPlan || t.plan || (locale === 'ar' ? 'الخطة' : 'Plan')}
              suppressHydrationWarning
            />
          )}
          noOptionsText={locale === 'ar' ? 'لا توجد نتائج' : 'No options'}
          clearText={locale === 'ar' ? 'مسح' : 'Clear'}
          openText={locale === 'ar' ? 'فتح' : 'Open'}
          closeText={locale === 'ar' ? 'إغلاق' : 'Close'}
        />

        {/* ── Employee Autocomplete ── */}
        <Autocomplete
          size='small'
          disabled={lookupsLoading}
          options={employeeOptions}
          getOptionLabel={opt => lookupOptionLabel(opt)}
          isOptionEqualToValue={(opt, val) => opt.id === val.id}
          value={employeeOptions.find(e => e.id === params.employeeId) ?? null}
          onChange={(_, newVal) =>
            setParams(prev => ({ ...prev, employeeId: newVal?.id || undefined, page: 1 }))
          }
          sx={{
            flex: '0 0 auto',
            minWidth: 250,
            '& .MuiOutlinedInput-root': {
              borderRadius: '8px',
              bgcolor: 'action.hover',
              '& fieldset': { border: 'none' }
            }
          }}
          renderInput={inputParams => (
            <TextField
              {...inputParams}
              label={t.filterLabelEmployee || (locale === 'ar' ? 'الموظف' : 'Employee')}
              suppressHydrationWarning
            />
          )}
          noOptionsText={locale === 'ar' ? 'لا توجد نتائج' : 'No options'}
          clearText={locale === 'ar' ? 'مسح' : 'Clear'}
          openText={locale === 'ar' ? 'فتح' : 'Open'}
          closeText={locale === 'ar' ? 'إغلاق' : 'Close'}
        />

        <TextField
          select
          size='small'
          label={t.filterLabelStatus || t.filterStatus || t.status || (locale === 'ar' ? 'الحالة' : 'Status')}
          value={params.status || ''}
          onChange={e => setParams(prev => ({ ...prev, status: e.target.value as string, page: 1 }))}
          SelectProps={{
            displayEmpty: true,
            renderValue: selected => {
              const v = String(selected ?? '')
              if (!v) return t.statusAll || (locale === 'ar' ? 'كل الحالات' : 'All statuses')
              const d = statusChipDisplay(v)
              return `${d.icon} ${d.label}`
            }
          }}
          sx={{
            flex: '0 0 auto',
            minWidth: 220,
            '& .MuiOutlinedInput-root': {
              borderRadius: '8px',
              bgcolor: 'action.hover',
              '& fieldset': { border: 'none' }
            }
          }}
          suppressHydrationWarning
        >
          <MenuItem value=''>{t.statusAll || 'All statuses'}</MenuItem>
          <MenuItem value='Planned'>
            🟡 {t.statusPlanned || 'Planned'}
          </MenuItem>
          <MenuItem value='InProgress'>
            🔵 {t.statusInProgress || 'In progress'}
          </MenuItem>
          <MenuItem value='Completed'>
            ✅ {t.statusCompleted || 'Completed'}
          </MenuItem>
          <MenuItem value='Cancelled'>
            ⚫ {t.statusCancelled || 'Cancelled'}
          </MenuItem>
        </TextField>

        <ExportButton
          fetcher={async () => {
            const { getSessionsPaged } = await import('@/services/training/sessions')
            const result = await getSessionsPaged({ pageSize: 10000 })
            return result.items || []
          }}
          columns={sessionExportColumns}
          filename='training-sessions'
          sheetName='Sessions'
          rtl={locale === 'ar'}
          buttonLabel={dictionary['shared']?.ExportExcel || (locale === 'ar' ? 'تصدير Excel' : 'Export Excel')}
          permission={PERMISSIONS.EXPORT.ANY}
        />
        <PermissionGate permission={PERMISSIONS.TRAINING_SESSIONS.CREATE}>
          <Button
            variant='contained'
            startIcon={<i className='ri-add-line' />}
            onClick={openCreateDrawer}
            sx={{
              flexShrink: 0,
              marginInlineStart: 'auto',
              marginInlineEnd: 1.5,
              borderRadius: '8px',
              px: { xs: 4, sm: 7 },
              py: 2.4,
              fontWeight: 700,
              whiteSpace: 'nowrap',
              boxShadow: '0 4px 12px rgba(var(--mui-palette-primary-mainChannel), 0.3)'
            }}
            suppressHydrationWarning
          >
            {t.addNew || 'Add Session'}
          </Button>
        </PermissionGate>
      </Box>

      <SharedTable
        table={table}
        loading={loading || lookupsLoading}
        columnsCount={columns.length}
        onRowClick={(row) => router.push(`/${locale}/training/sessions/${row.id}`)}
        emptyMessage={shared.No_data_available || 'No sessions found'}
        loadingMessage={shared.Loading || 'Loading sessions...'}
      />

      <TablePagination
        component='div'
        count={meta.totalCount}
        page={meta.page - 1}
        rowsPerPage={params.pageSize || 10}
        onPageChange={(_, page) => setParams(prev => ({ ...prev, page: page + 1 }))}
        onRowsPerPageChange={e => setParams(prev => ({ ...prev, pageSize: parseInt(e.target.value), page: 1 }))}
      />
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        itemName={
          sessionToDelete
            ? (locale === 'ar' ? sessionToDelete.programNameAr : sessionToDelete.programName)?.trim() ||
              sessionToDelete.sessionNumber ||
              '—'
            : ''
        }
        deleting={deleting}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleConfirmDelete}
      />

      <SessionFormDrawer
        open={drawerOpen}
        editingSessionId={editingSessionId}
        onClose={closeDrawer}
        onRefresh={refresh}
      />
    </Box>
  )
}

export default SessionsList

