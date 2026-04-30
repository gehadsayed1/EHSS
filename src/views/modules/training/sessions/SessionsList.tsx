'use client'

import { useState, useMemo, useEffect, useRef } from 'react'

import { useParams } from 'next/navigation'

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
  MenuItem
} from '@mui/material'
import type { TextFieldProps } from '@mui/material/TextField'
import { createColumnHelper, flexRender, getCoreRowModel, useReactTable, getFilteredRowModel } from '@tanstack/react-table'
import type { FilterFn } from '@tanstack/react-table'
import { rankItem } from '@tanstack/match-sorter-utils'
import type { RankingInfo } from '@tanstack/match-sorter-utils'

import { toast } from 'react-hot-toast'

import DeleteConfirmDialog from '@/components/dialogs/DeleteConfirmDialog'

import { useDictionary } from '@/contexts/DictionaryContext'
import { useTrainingSessions } from '@/hooks/useTrainingSessions'
import { deleteSession } from '@/services/training/sessions'
import type { TrainingSession } from '@/types/training'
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
  ...props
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

  return (
    <TextField
      {...props}
      value={value}
      onChange={e => setValue(e.target.value)}
      size='small'
      suppressHydrationWarning
    />
  )
}

const SessionsList = () => {
  const { lang: locale } = useParams()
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
    searchTerm: ''
  })

  // Delete Dialog State
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [sessionToDelete, setSessionToDelete] = useState<TrainingSession | null>(null)
  const [deleting, setDeleting] = useState(false)

  const handleDeleteClick = (session: TrainingSession) => {
    setSessionToDelete(session)
    setDeleteDialogOpen(true)
  }

  const handleConfirmDelete = async () => {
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
  }

  const columns = useMemo(() => [
    columnHelper.accessor('programName', {
      header: t.program || 'Program',
      cell: info => {
        const row = info.row.original
        const name = locale === 'ar' ? row.programNameAr : row.programName


return <Typography color='text.primary' sx={{ fontWeight: 500 }}>{name}</Typography>
      }
    }),
    columnHelper.accessor('trainerName', {
      header: t.trainer || 'Trainer',
      cell: info => {
        const row = info.row.original
        const name = locale === 'ar' ? row.trainerNameAr : row.trainerName


return <Typography variant='body2'>{name}</Typography>
      }
    }),
    columnHelper.accessor('startDate', {
      header: t.startDate || 'Start Date',
      cell: info => <Typography variant='body2'>{new Date(info.getValue()).toLocaleDateString()}</Typography>
    }),
    columnHelper.accessor('status', {
      header: t.status || 'Status',
      cell: info => {
        const status = info.getValue()
        let color: any = 'default'
        let label = 'Planned'

        if (status === SessionStatus.IN_PROGRESS) { color = 'info'; label = 'In Progress' }
        else if (status === SessionStatus.COMPLETED) { color = 'success'; label = 'Completed' }
        else if (status === SessionStatus.CANCELLED) { color = 'error'; label = 'Cancelled' }

        return (
          <Chip
            icon={<i className='ri-checkbox-blank-circle-fill' style={{ fontSize: '8px' }} />}
            label={label}
            size='small'
            color={color}
            variant='tonal'
            sx={{
              '& .MuiChip-icon': {
                color: 'inherit'
              },
              fontWeight: 500
            }}
          />
        )
      }
    }),
    columnHelper.accessor('attendeesCount', {
      header: t.attendees || 'Attendees',
      cell: info => <Typography variant='body2'>{info.getValue()} / {info.row.original.capacity}</Typography>
    }),
    columnHelper.display({
      id: 'actions',
      header: shared.actions || 'Actions',
      cell: info => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <IconButton size='small'>
            <i className='ri-eye-line' />
          </IconButton>
          <IconButton size='small'>
            <i className='ri-edit-box-line' />
          </IconButton>
          <IconButton size='small' color='error' onClick={() => handleDeleteClick(info.row.original)}>
            <i className='ri-delete-bin-7-line' />
          </IconButton>
        </Box>
      )
    })
  ], [t, locale, shared.actions])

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
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <Button
            variant='contained'
            startIcon={<i className='ri-add-line' />}
            sx={{ 
              borderRadius: 0.5, 
              px: 4, 
              py: 1.5, 
              fontWeight: 600,
              boxShadow: '0 4px 14px rgba(var(--mui-palette-primary-mainChannel) / 0.4)'
            }}
          >
            {t.addNew || 'Add Session'}
          </Button>
        </Box>
      </Box>

      {/* Filters Bar */}
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'nowrap',
          alignItems: 'center',
          gap: 1.5,
          mb: 3,
          overflowX: 'auto',
          pb: 1
        }}
      >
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
      </Box>

      <SharedTable
        table={table}
        loading={loading}
        columnsCount={columns.length}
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
    </Box>
  )
}

export default SessionsList

