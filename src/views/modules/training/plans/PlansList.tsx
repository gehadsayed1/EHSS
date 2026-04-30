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
  Dialog,
  DialogContent,
  MenuItem
} from '@mui/material'
import type { TextFieldProps } from '@mui/material/TextField'
import { createColumnHelper, flexRender, getCoreRowModel, useReactTable, getFilteredRowModel } from '@tanstack/react-table'
import type { FilterFn } from '@tanstack/react-table'
import { rankItem } from '@tanstack/match-sorter-utils'
import type { RankingInfo } from '@tanstack/match-sorter-utils'

import { toast } from 'react-hot-toast'

import { useDictionary } from '@/contexts/DictionaryContext'
import { getPlansPaged, deletePlan } from '@/services/training/plans'
import type { TrainingPlan } from '@/types/training'
import SharedTable from '@/components/table/SharedTable'
import DeleteConfirmDialog from '@/components/dialogs/DeleteConfirmDialog'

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

const columnHelper = createColumnHelper<TrainingPlan>()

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

const PlansList = () => {
  const { lang: locale } = useParams()
  const dictionary = useDictionary()
  const t = (dictionary as any)?.training?.plans || {}
  const shared = (dictionary as any)?.shared || {}

  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<TrainingPlan[]>([])
  const [params, setParams] = useState({ page: 1, pageSize: 10, searchTerm: '' })
  const [totalCount, setTotalCount] = useState(0)

  // Delete Dialog State
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [planToDelete, setPlanToDelete] = useState<TrainingPlan | null>(null)
  const [deleting, setDeleting] = useState(false)

  const fetchData = async () => {
    setLoading(true)

    try {
      const response = await getPlansPaged(params)

      setData(response.items)
      setTotalCount(response.totalCount)
    } catch (error) {
      console.error('Error fetching plans:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [params])

  const handleDeleteClick = (plan: TrainingPlan) => {
    setPlanToDelete(plan)
    setDeleteDialogOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (!planToDelete) return

    try {
      setDeleting(true)
      await deletePlan(planToDelete.id)
      toast.success(shared.deleteSuccess || 'Plan deleted successfully')
      setDeleteDialogOpen(false)
      setPlanToDelete(null)
      fetchData()
    } catch (error) {
      console.error(error)
      toast.error(shared.deleteFailed || 'Failed to delete plan')
    } finally {
      setDeleting(false)
    }
  }

  const columns = useMemo(() => [
    columnHelper.accessor('title', {
      header: t.planTitle || 'Plan Title',
      cell: info => {
        const row = info.row.original
        const title = locale === 'ar' ? row.titleAr : row.title


return <Typography color='text.primary' sx={{ fontWeight: 500 }}>{title}</Typography>
      }
    }),
    columnHelper.accessor('year', {
      header: t.year || 'Year',
      cell: info => <Typography variant='body2'>{info.getValue()}</Typography>
    }),
    columnHelper.accessor('status', {
      header: t.status || 'Status',
      cell: info => {
        const status = info.getValue()
        let color: any = 'default'
        let label = status === 0 ? 'Draft' : status === 1 ? 'Approved' : 'Closed'

        if (status === 1) color = 'success'
        if (status === 0) color = 'warning'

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
    columnHelper.display({
      id: 'actions',
      header: shared.actions || 'Actions',
      cell: info => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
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
          <i className='ri-file-list-3-line' style={{ fontSize: 32, color: 'var(--mui-palette-primary-main)' }} />
          <Box>
            <Typography variant='h3' sx={{ fontWeight: 800, mb: 0.5 }}>
              {t.title || 'Training Plans'}
            </Typography>
            <Typography variant='body2' sx={{ color: 'text.secondary' }}>
              {shared.list || 'Plans List'}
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
            {t.addNew || 'Add Plan'}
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
        emptyMessage={shared.No_data_available || 'No plans found'}
        loadingMessage={shared.Loading || 'Loading plans...'}
      />

      <TablePagination
        component='div'
        count={totalCount}
        page={params.page - 1}
        rowsPerPage={params.pageSize || 10}
        onPageChange={(_, page) => setParams(prev => ({ ...prev, page: page + 1 }))}
        onRowsPerPageChange={e => setParams(prev => ({ ...prev, pageSize: parseInt(e.target.value), page: 1 }))}
      />
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        itemName={planToDelete ? (locale === 'ar' ? planToDelete.titleAr : planToDelete.title) : ''}
        deleting={deleting}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleConfirmDelete}
      />
    </Box>
  )
}

export default PlansList

