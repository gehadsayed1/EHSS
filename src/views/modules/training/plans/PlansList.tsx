'use client'

import { useState, useMemo, useEffect, useRef } from 'react'

import { useParams } from 'next/navigation'

import {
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
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  Skeleton
} from '@mui/material'
import type { TextFieldProps } from '@mui/material/TextField'
import { createColumnHelper, flexRender, getCoreRowModel, useReactTable, getFilteredRowModel } from '@tanstack/react-table'
import type { FilterFn } from '@tanstack/react-table'
import { rankItem } from '@tanstack/match-sorter-utils'
import type { RankingInfo } from '@tanstack/match-sorter-utils'

import { toast } from 'react-hot-toast'

import { useDictionary } from '@/contexts/DictionaryContext'
import { getPlansPaged, deletePlan, createPlan, updatePlan } from '@/services/training/plans'
import type { TrainingPlan } from '@/types/training'
import SharedTable from '@/components/table/SharedTable'
import DeleteConfirmDialog from '@/components/dialogs/DeleteConfirmDialog'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import ExportButton from '@/components/shared/ExportButton'
import { planExportColumns } from '@/utils/exportColumns'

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

const PlansList = () => {
  const { lang: locale } = useParams()
  const dictionary = useDictionary()
  const t = (dictionary as any)?.training?.plans || {}
  const shared = (dictionary as any)?.shared || {}

  /** MUI Select / TablePagination use useId(); defer to client to avoid SSR/client id drift (hydration warnings). */
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  const [loading, setLoading] = useState(false)
  const [data, setData] = useState<TrainingPlan[]>([])
  const [params, setParams] = useState<{ page: number, pageSize: number, searchTerm: string, year?: string | number }>({ page: 1, pageSize: 10, searchTerm: '' })
  const [year, setYear] = useState<string | number>('')
  const [totalCount, setTotalCount] = useState(0)

  // Delete Dialog State
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [planToDelete, setPlanToDelete] = useState<TrainingPlan | null>(null)
  const [deleting, setDeleting] = useState(false)

  // Dialog State
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingPlan, setEditingPlan] = useState<TrainingPlan | null>(null)
  const [planYear, setPlanYear] = useState<number>(new Date().getFullYear() + 1)
  const [saving, setSaving] = useState(false)

  const getErrorMessage = (error: any, defaultMsg: string) => {
    const errObj = error.response?.data?.errors

    if (errObj) {
      return Object.values(errObj).flat().join(' | ')
    }

    return error.response?.data?.message || error.response?.data?.title || error.message || defaultMsg
  }

  const handleSavePlan = async () => {
    try {
      setSaving(true)
      let msg = ''

      if (editingPlan) {
        const response = await updatePlan(editingPlan.id, { id: editingPlan.id, year: planYear })

        msg = (response as any)?.message || shared.success || 'Plan updated successfully'
      } else {
        const response = await createPlan({ year: planYear })

        msg = (response as any)?.message || shared.success || 'Plan created successfully'
      }

      toast.success(msg)
      setDialogOpen(false)
      fetchData()
    } catch (error) {
      console.error(error)
      toast.error(getErrorMessage(error, shared.error || 'Failed to save plan'))
    } finally {
      setSaving(false)
    }
  }

  const fetchData = async () => {
    setLoading(true)

    try {
      const response = await getPlansPaged(params)

      setData(response.items)
      setTotalCount(response.totalCount)
    } catch (error) {
      console.error('Error fetching plans:', error)
      toast.error(getErrorMessage(error, shared.loadFailed || 'Failed to load plans'))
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
      toast.error(getErrorMessage(error, shared.deleteFailed || 'Failed to delete plan'))
    } finally {
      setDeleting(false)
    }
  }

  const columns = useMemo(() => [
    columnHelper.accessor('year', {
      id: 'title',
      header: t.planTitle || 'Plan Title',
      cell: info => {
        const row = info.row.original
        const title = locale === 'ar' ? `خطة التدريب لعام ${row.year}` : `Training Plan ${row.year}`

        return <Typography color='text.primary' sx={{ fontWeight: 600 }}>{title}</Typography>
      }
    }),
    columnHelper.accessor('year', {
      header: t.year || 'Year',
      cell: info => (
        <Chip label={info.getValue()} size='small' color='primary' variant='outlined' sx={{ fontWeight: 600 }} />
      )
    }),
    columnHelper.display({
      id: 'sessions',
      header: locale === 'ar' ? 'الجلسات' : 'Sessions',
      cell: info => {
        const row = info.row.original
        const count = row.sessionCount ?? row.sessions?.length ?? 0


return (
          <Chip
            label={locale === 'ar' ? `${count} جلسة` : `${count} Session${count !== 1 ? 's' : ''}`}
            size='small'
            color='info'
            variant='tonal'
            sx={{ fontWeight: 500 }}
          />
        )
      }
    }),
    columnHelper.accessor('createdByName', {
      header: locale === 'ar' ? 'بواسطة' : 'Created By',
      cell: info => (
        <Typography variant='body2' color='text.secondary'>
          {(info.getValue() as string | null | undefined) || '-'}
        </Typography>
      )
    }),
    columnHelper.display({
      id: 'actions',
      header: shared.actions || 'Actions',
      cell: info => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <PermissionGate permission={PERMISSIONS.TRAINING_PLANS.EDIT}>
            <IconButton size='small' color='primary' onClick={() => {
              setEditingPlan(info.row.original)
              setPlanYear(info.row.original.year)
              setDialogOpen(true)
            }}>
              <i className='ri-edit-box-line' />
            </IconButton>
          </PermissionGate>
          <PermissionGate permission={PERMISSIONS.TRAINING_PLANS.DELETE}>
            <IconButton size='small' color='error' onClick={() => handleDeleteClick(info.row.original)}>
              <i className='ri-delete-bin-7-line' />
            </IconButton>
          </PermissionGate>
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
          {isClient ? (
            <>
              <DebouncedInput
                placeholder={(shared.Search || 'Search') + '...'}
                value={params.searchTerm || ''}
                onChange={value => setParams(prev => ({ ...prev, searchTerm: String(value), page: 1 }))}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position='start'>
                      <i className='ri-search-line' />
                    </InputAdornment>
                  )
                }}
                sx={{
                  minWidth: 250,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '8px',
                    bgcolor: 'action.hover',
                    '& fieldset': { border: 'none' }
                  }
                }}
              />

              <TextField
                select
                size='small'
                value={year}
                onChange={e => {
                  const val = e.target.value

                  setYear(val)
                  setParams(prev => ({ ...prev, year: val, page: 1 }))
                }}
                SelectProps={{ displayEmpty: true }}
                sx={{
                  minWidth: 220,
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '8px',
                    bgcolor: 'action.hover',
                    '& fieldset': { border: 'none' }
                  }
                }}
                suppressHydrationWarning
              >
                <MenuItem value=''>{locale === 'ar' ? 'كل السنوات' : 'All Years'}</MenuItem>
                {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - 3 + i).map(y => (
                  <MenuItem key={y} value={y}>
                    {y}
                  </MenuItem>
                ))}
              </TextField>
            </>
          ) : (
            <>
              <Skeleton variant='rounded' width={250} height={40} sx={{ borderRadius: '8px' }} />
              <Skeleton variant='rounded' width={160} height={40} sx={{ borderRadius: '8px' }} />
            </>
          )}
        </Box>

        <ExportButton
          fetcher={async () => {
            const { getPlansPaged } = await import('@/services/training/plans')
            const result = await getPlansPaged({ pageSize: 10000 })
            return result.items || []
          }}
          columns={planExportColumns}
          filename='training-plans'
          sheetName='Plans'
          rtl={locale === 'ar'}
          buttonLabel={dictionary['shared']?.ExportExcel || (locale === 'ar' ? 'تصدير Excel' : 'Export Excel')}
          permission={PERMISSIONS.EXPORT.ANY}
        />
        <PermissionGate permission={PERMISSIONS.TRAINING_PLANS.CREATE}>
          <Button
            variant='contained'
            startIcon={<i className='ri-add-line' />}
            onClick={() => {
              setEditingPlan(null)
              setPlanYear(new Date().getFullYear() + 1)
              setDialogOpen(true)
            }}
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
            {t.addNew || 'Add Plan'}
          </Button>
        </PermissionGate>
      </Box>

      <SharedTable
        table={table}
        loading={loading}
        columnsCount={columns.length}
        emptyMessage={shared.No_data_available || 'No plans found'}
        loadingMessage={shared.Loading || 'Loading plans...'}
      />

      {isClient ? (
        <TablePagination
          component='div'
          count={totalCount}
          page={params.page - 1}
          rowsPerPage={params.pageSize || 10}
          onPageChange={(_, page) => setParams(prev => ({ ...prev, page: page + 1 }))}
          onRowsPerPageChange={e => setParams(prev => ({ ...prev, pageSize: parseInt(e.target.value), page: 1 }))}
        />
      ) : (
        <Skeleton variant='rounded' width='100%' height={52} sx={{ mt: 1 }} />
      )}
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        itemName={planToDelete ? (locale === 'ar' ? planToDelete.titleAr : planToDelete.title) : ''}
        deleting={deleting}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleConfirmDelete}
      />

      <Dialog open={dialogOpen} onClose={() => !saving && setDialogOpen(false)} maxWidth='xs' fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>
          {editingPlan ? (shared.Edit || 'Edit') : (t.addNew || 'Add Plan')}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 2 }}>
            <TextField
              select
              fullWidth
              label={t.year || 'Year'}
              value={planYear}
              onChange={e => setPlanYear(Number(e.target.value))}
            >
              {Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - 3 + i).map(y => (
                <MenuItem key={y} value={y}>
                  {y}
                </MenuItem>
              ))}
            </TextField>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setDialogOpen(false)} disabled={saving} variant='outlined' color='secondary'>
            {shared.cancel || 'Cancel'}
          </Button>
          <PermissionGate permission={PERMISSIONS.TRAINING_PLANS.EDIT}>
            <Button onClick={handleSavePlan} disabled={saving} variant='contained' color='primary'>
              {saving ? <CircularProgress size={24} color='inherit' /> : (shared.save || 'Save')}
            </Button>
          </PermissionGate>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default PlansList

