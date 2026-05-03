'use client'

import { useState, useMemo, useEffect, useRef, useCallback } from 'react'

import { useParams, useRouter } from 'next/navigation'

import {
  Card,
  Typography,
  Button,
  TablePagination,
  IconButton,
  Box,
  Chip,
  TextField,
  InputAdornment,
  CircularProgress,
  MenuItem,
  Tooltip
} from '@mui/material'
import type { TextFieldProps } from '@mui/material/TextField'
import { createColumnHelper, flexRender, getCoreRowModel, useReactTable, getFilteredRowModel } from '@tanstack/react-table'
import type { FilterFn } from '@tanstack/react-table'
import { rankItem } from '@tanstack/match-sorter-utils'
import type { RankingInfo } from '@tanstack/match-sorter-utils'

import { toast } from 'react-hot-toast'

import DeleteConfirmDialog from '@/components/dialogs/DeleteConfirmDialog'
import SessionFormDrawer from './SessionFormDrawer'

import { useDictionary } from '@/contexts/DictionaryContext'
import { useTrainingSessions } from '@/hooks/useTrainingSessions'
import { deleteSession } from '@/services/training/sessions'
import { getSessionTrainerDisplayName, type TrainingSession } from '@/types/training'
import { SessionStatus } from '@/types/training'
import SharedTable from '@/components/table/SharedTable'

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

const getStatusDisplay = (status: string | number, locale: string) => {
  const s = String(status).toLowerCase()

  if (s === '0' || s === 'planned') return { label: locale === 'ar' ? 'مخطط' : 'Planned', color: 'warning', icon: '🟡' }
  if (s === '1' || s === 'in_progress' || s === 'inprogress' || s === 'in progress') return { label: locale === 'ar' ? 'قيد التنفيذ' : 'In Progress', color: 'info', icon: '🔵' }
  if (s === '2' || s === 'completed') return { label: locale === 'ar' ? 'مكتمل' : 'Completed', color: 'success', icon: '✅' }
  if (s === '3' || s === 'cancelled') return { label: locale === 'ar' ? 'ملغي' : 'Cancelled', color: 'default', icon: '⚫' }

return { label: status, color: 'default', icon: '' }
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
    status: ''
  })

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
      header: t.sessionCode || 'Code',
      cell: info => <Typography variant='body2'>{info.getValue() || '—'}</Typography>
    }),
    columnHelper.accessor('programName', {
      header: t.program || 'Program',
      cell: info => {
        const row = info.row.original
        const name = locale === 'ar' ? row.programNameAr : row.programName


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
      header: t.startDate || 'Start Date',
      cell: info => <Typography variant='body2'>{new Date(info.getValue()).toLocaleDateString()}</Typography>
    }),
    columnHelper.accessor('status', {
      header: t.status || 'Status',
      cell: info => {
        const display = getStatusDisplay(info.getValue() as string | number, locale as string)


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
      header: t.attendees || 'Attendees',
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
      header: shared.actions || 'Actions',
      cell: info => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Tooltip title={shared.view || 'View'}>
            <IconButton
              size='small'
              onClick={() => router.push(`/${locale}/training/sessions/${info.row.original.id}`)}
            >
              <i className='ri-eye-line' />
            </IconButton>
          </Tooltip>
          <Tooltip title={shared.edit || 'Edit'}>
            <IconButton size='small' onClick={() => openEditDrawer(info.row.original)}>
              <i className='ri-edit-box-line' />
            </IconButton>
          </Tooltip>
          <Tooltip title={shared.delete || 'Delete'}>
            <IconButton size='small' color='error' onClick={() => handleDeleteClick(info.row.original)}>
              <i className='ri-delete-bin-7-line' />
            </IconButton>
          </Tooltip>
        </Box>
      )
    })
  ], [t, locale, shared, router, openEditDrawer, handleDeleteClick])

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
              {shared.list || 'Sessions List'}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Action & Filters Bar */}
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 3,
          mb: 6
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
        <DebouncedInput
          placeholder={(shared.Search || 'Search') + '...'}
          value={params.searchTerm || ''}
          onChange={value => setParams(prev => ({ ...prev, searchTerm: String(value), page: 1 }))}
          InputProps={{
            startAdornment: (
              <InputAdornment position='start'>
                <i className='ri-search-line' style={{ color: 'var(--mui-palette-primary-main)', fontSize: 20, marginBottom: '4px' }} />
              </InputAdornment>
            )
          }}
          sx={{
            minWidth: 220,
            '& .MuiOutlinedInput-root': {
              borderRadius: '8px',
              bgcolor: 'action.hover'
            }
          }}
        />

        <TextField
          select
          size='small'
          value={params.status || ''}
          onChange={e => setParams(prev => ({ ...prev, status: e.target.value as string, page: 1 }))}
          SelectProps={{ displayEmpty: true }}
          sx={{
            minWidth: 160,
            '& .MuiOutlinedInput-root': {
              borderRadius: '8px',
              bgcolor: 'action.hover',
              '& fieldset': { border: 'none' }
            }
          }}
          suppressHydrationWarning
        >
          <MenuItem value=''>{locale === 'ar' ? 'كل الحالات' : 'All Statuses'}</MenuItem>
          <MenuItem value='Planned'>🟡 {locale === 'ar' ? 'مخطط' : 'Planned'}</MenuItem>
          <MenuItem value='InProgress'>🔵 {locale === 'ar' ? 'قيد التنفيذ' : 'In Progress'}</MenuItem>
          <MenuItem value='Completed'>✅ {locale === 'ar' ? 'مكتمل' : 'Completed'}</MenuItem>
          <MenuItem value='Cancelled'>⚫ {locale === 'ar' ? 'ملغي' : 'Cancelled'}</MenuItem>
        </TextField>
        </Box>

        <Button
          variant='contained'
          startIcon={<i className='ri-add-line' />}
          onClick={openCreateDrawer}
          sx={{
            borderRadius: '8px',
            px: 6,
            py: 2.5,
            fontWeight: 700,
            boxShadow: '0 4px 12px rgba(var(--mui-palette-primary-mainChannel), 0.3)',
            marginRight: 10
          }}
          suppressHydrationWarning
        >
          {t.addNew || 'Add Session'}
        </Button>
      </Box>

      <SharedTable
        table={table}
        loading={loading}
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
        itemName={sessionToDelete ? (locale === 'ar' ? sessionToDelete.programNameAr : sessionToDelete.programName) : ''}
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

