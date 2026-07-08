'use client'

import { useState, useMemo, useEffect, useRef } from 'react'

import { useParams } from 'next/navigation'

import {
  Card,
  CardContent,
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
  MenuItem,
  Tooltip,
  InputBase,
  Divider
} from '@mui/material'
import type { TextFieldProps } from '@mui/material/TextField'
import { createColumnHelper, flexRender, getCoreRowModel, useReactTable, getFilteredRowModel } from '@tanstack/react-table'
import type { FilterFn } from '@tanstack/react-table'
import { rankItem } from '@tanstack/match-sorter-utils'
import type { RankingInfo } from '@tanstack/match-sorter-utils'
import { toast } from 'react-hot-toast'

import Link from '@/components/Link'
import { useDictionary } from '@/contexts/DictionaryContext'
import { useTrainingPrograms } from '@/hooks/useTrainingPrograms'
import { deleteProgram, toggleProgramStatus } from '@/services/training/programs'
import type { TrainingProgram } from '@/types/training'
import { ProgramStatus } from '@/types/training'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import ProgramForm from './ProgramForm'
import ProgramDetailsView from './ProgramDetailsView'
import SharedTable from '@/components/table/SharedTable'
import DeleteConfirmDialog from '@/components/dialogs/DeleteConfirmDialog'
import ExportButton from '@/components/shared/ExportButton'
import { programExportColumns } from '@/utils/exportColumns'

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

const columnHelper = createColumnHelper<TrainingProgram>()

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

const ProgramsList = () => {
  const { lang: locale } = useParams()
  const dictionary = useDictionary()
  const t = (dictionary as any)?.training?.programs || {}
  const shared = (dictionary as any)?.shared || {}

  const [searchTerm, setSearchTerm] = useState('')
  const [category, setCategory] = useState<string | number>('')
  const [status, setStatus] = useState<string | number>('')
  const [open, setOpen] = useState(false)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [selectedProgram, setSelectedProgram] = useState<TrainingProgram | undefined>()
  const [togglingId, setTogglingId] = useState<string | null>(null)

  // Delete Dialog State
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [programToDelete, setProgramToDelete] = useState<TrainingProgram | null>(null)
  const [deleting, setDeleting] = useState(false)

  const {
    data,
    loading,
    params,
    setParams,
    meta,
    refresh
  } = useTrainingPrograms({
    page: 1,
    pageSize: 10,
    searchTerm: '',
    category: '',
    status: ''
  })

  const handleEdit = (program: TrainingProgram) => {
    setSelectedProgram(program)
    setOpen(true)
  }

  const handleView = (program: TrainingProgram) => {
    setSelectedProgram(program)
    setDetailsOpen(true)
  }

  const handleClose = () => {
    setOpen(false)
    setDetailsOpen(false)
    setSelectedProgram(undefined)
  }

  const handleSuccess = () => {
    handleClose()
    refresh()
  }

  const handleDeleteClick = (program: TrainingProgram) => {
    setProgramToDelete(program)
    setDeleteDialogOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (!programToDelete) return

    try {
      setDeleting(true)
      await deleteProgram(programToDelete.id)
      toast.success(shared.deleteSuccess || 'Program deleted successfully')
      setDeleteDialogOpen(false)
      setProgramToDelete(null)
      refresh()
    } catch (error) {
      console.error(error)
      toast.error(shared.deleteFailed || 'Failed to delete program')
      setDeleteDialogOpen(false)
      setProgramToDelete(null)
    } finally {
      setDeleting(false)
    }
  }

  const columns = useMemo(() => [
    columnHelper.accessor('programNumber', {
      header: t.programCode || 'Code',
      cell: info => <Typography color='text.primary'>{info.getValue()}</Typography>
    }),
    columnHelper.accessor('name', {
      header: t.programTitle || 'Title',
      cell: info => {
        const row = info.row.original
        const raw = locale === 'ar' ? row.nameAr : row.name
        const title = raw?.trim() || '—'

        return (
          <Typography
            color='primary'
            className='font-medium hover:underline'
            sx={{ cursor: 'pointer' }}
            onClick={() => handleView(row)}
          >
            {title}
          </Typography>
        )
      }
    }),
    columnHelper.accessor('categoryName', {
      header: t.category || 'Category',
      cell: info => <Chip label={info.getValue()} size='small' variant='tonal' color='primary' />
    }),
    columnHelper.accessor('durationHours', {
      header: t.duration || 'Duration',
      cell: info => <Typography>{info.getValue()} hrs</Typography>
    }),
    columnHelper.accessor('statusName', {
      header: t.status || 'Status',
      cell: info => {
        const row = info.row.original
        let color: any = 'default'

        if (row.status === 0) color = 'success'
        else if (row.status === 1) color = 'warning'
        else if (row.status === 2) color = 'error'

        return (
          <Chip
            icon={<i className='ri-checkbox-blank-circle-fill' style={{ fontSize: '8px' }} />}
            label={info.getValue()}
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
      header: t.hdrActions || shared.actions || 'Actions',
      cell: info => {
        const row = info.row.original

        return (
          <Box className='flex items-center gap-2'>
            <PermissionGate permission={PERMISSIONS.TRAINING_PROGRAMS.EDIT}>
              <Tooltip title={locale === 'ar' ? (row.status === 0 ? 'تعطيل' : 'تفعيل') : (row.status === 0 ? 'Deactivate' : 'Activate')}>
              <IconButton
                size='medium'
                color={row.status === 0 ? 'success' : 'default'}
                disabled={togglingId === row.id}
                onClick={async (e) => {
                  e.stopPropagation()

                  try {
                    setTogglingId(row.id)
                    const targetIsActive = row.status !== 0

                    await toggleProgramStatus(row.id, targetIsActive)
                    toast.success(shared.success || 'Status updated')
                    await refresh()
                  } catch (error) {
                    toast.error(shared.error || 'Failed to update status')
                  } finally {
                    setTogglingId(null)
                  }
                }}
                sx={{
                  width: 42,
                  height: 42,
                  bgcolor: row.status === 0 ? 'success.lighter' : 'action.hover',
                  '&:hover': {
                    bgcolor: row.status === 0 ? 'success.light' : 'action.selected'
                  }
                }}
              >
                {togglingId === row.id ? (
                  <CircularProgress size={22} thickness={5} color='inherit' />
                ) : (
                  <i
                    className={row.status === 0 ? 'ri-toggle-fill' : 'ri-toggle-line'}
                    style={{ fontSize: '1.6rem' }}
                  />
                )}
              </IconButton>
            </Tooltip>
            </PermissionGate>
            <Divider orientation='vertical' flexItem sx={{ mx: 1, my: 2 }} />
            <PermissionGate permission={PERMISSIONS.TRAINING_PROGRAMS.VIEW}>
              <Tooltip title={shared.view || 'View'}>
                <IconButton
                  size='small'
                  onClick={() => handleView(row)}
                >
                  <i className='ri-eye-line' />
                </IconButton>
              </Tooltip>
            </PermissionGate>
            <PermissionGate permission={PERMISSIONS.TRAINING_PROGRAMS.EDIT}>
              <Tooltip title={shared.edit || 'Edit'}>
                <IconButton size='small' onClick={() => handleEdit(row)}>
                  <i className='ri-edit-box-line' />
                </IconButton>
              </Tooltip>
            </PermissionGate>
            <PermissionGate permission={PERMISSIONS.TRAINING_PROGRAMS.DELETE}>
              <Tooltip title={shared.delete || 'Delete'}>
                <IconButton size='small' color='error' onClick={() => handleDeleteClick(row)}>
                  <i className='ri-delete-bin-7-line' />
                </IconButton>
              </Tooltip>
            </PermissionGate>
          </Box>
        )
      }
    })
  ], [t, locale, shared, refresh])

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
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0 }} suppressHydrationWarning>
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 6,
          flexWrap: 'wrap',
          gap: 4
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <i className='ri-graduation-cap-line' style={{ fontSize: 40, color: 'var(--mui-palette-primary-main)' }} />
          <Box>
            <Typography variant='h3' sx={{ fontWeight: 800, mb: 0.5 }}>
              {t.title || 'Training Programs'}
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              {t.subtitle || 'Manage and monitor your training programs'}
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
            value={category}
            onChange={e => {
              const val = e.target.value

              setCategory(val)
              setParams(prev => ({ ...prev, category: val, page: 1 }))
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
            <MenuItem value=''>{t.allCategories || (locale === 'ar' ? 'كل الفئات' : 'All categories')}</MenuItem>
            <MenuItem value={2}>{t.categories?.['2'] || 'Specialized'}</MenuItem>
            <MenuItem value={0}>{t.categories?.['0'] || 'Developmental'}</MenuItem>
            <MenuItem value={1}>{t.categories?.['1'] || 'Qualifying'}</MenuItem>
            <MenuItem value={5}>{t.categories?.['5'] || 'Workshops'}</MenuItem>
          </TextField>

          <TextField
            select
            size='small'
            value={status}
            onChange={e => {
              const val = e.target.value

              setStatus(val)
              setParams(prev => ({ ...prev, status: val, page: 1 }))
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
            <MenuItem value=''>{t.allStatuses || (locale === 'ar' ? 'كل الحالات' : 'All statuses')}</MenuItem>
            <MenuItem value='Active'>{t.statusActive || (locale === 'ar' ? 'نشط' : 'Active')}</MenuItem>
            <MenuItem value='Inactive'>{t.statusInactive || (locale === 'ar' ? 'غير نشط' : 'Inactive')}</MenuItem>
          </TextField>
        </Box>

        <ExportButton
          fetcher={async () => {
            const { getProgramsPaged } = await import('@/services/training/programs')
            const result = await getProgramsPaged({ pageSize: 10000 })
            return result.items || []
          }}
          columns={programExportColumns}
          filename='training-programs'
          sheetName='Programs'
          rtl={locale === 'ar'}
          buttonLabel={dictionary['shared']?.ExportExcel || (locale === 'ar' ? 'تصدير Excel' : 'Export Excel')}
          permission={PERMISSIONS.EXPORT.ANY}
        />
        <PermissionGate permission={PERMISSIONS.TRAINING_PROGRAMS.CREATE}>
          <Button
            variant='contained'
            startIcon={<i className='ri-add-line' />}
            onClick={() => {
              setSelectedProgram(undefined)
              setOpen(true)
            }}
            sx={{
              borderRadius: '8px',
              px: 6,
              py: 2.5,
              fontWeight: 700,
              boxShadow: '0 4px 12px rgba(var(--mui-palette-primary-mainChannel), 0.3)',
              marginRight:10,
            }}
            suppressHydrationWarning
          >
            {t.addNew || 'Add Program'}
          </Button>
        </PermissionGate>
      </Box>

      <SharedTable
        table={table}
        loading={loading && !togglingId}
        columnsCount={columns.length}
        onRowClick={handleView}
        emptyMessage={shared.No_data_available || 'No programs found'}
        loadingMessage={shared.Loading || 'Loading programs...'}
      />

      <TablePagination
        component='div'
        count={meta.totalCount}
        page={meta.page - 1}
        rowsPerPage={params.pageSize || 10}
        onPageChange={(_, page) => setParams(prev => ({ ...prev, page: page + 1 }))}
        onRowsPerPageChange={e => setParams(prev => ({ ...prev, pageSize: parseInt(e.target.value), page: 1 }))}
        suppressHydrationWarning
      />

      <Dialog
        open={open}
        onClose={(_, reason) => {
          if (reason === 'backdropClick' || reason === 'escapeKeyDown') return
        }}
        disableEscapeKeyDown
        fullWidth
        maxWidth='md'
        BackdropProps={{
          sx: {
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
            backdropFilter: 'blur(4px)'
          }
        }}
        PaperProps={{
          sx: {
            borderRadius: '6px',
            boxShadow: '0 20px 60px rgba(2, 6, 23, 0.25)'
          }
        }}
      >
        <DialogContent sx={{ p: { xs: 3, sm: 5 } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', mb: 4 }}>
            <IconButton onClick={handleClose} aria-label='close'>
              <i className='tabler-x' />
            </IconButton>
          </Box>
          <ProgramForm program={selectedProgram} onCancel={handleClose} onSuccess={handleSuccess} />
        </DialogContent>
      </Dialog>

      <Dialog
        open={detailsOpen}
        onClose={handleClose}
        fullWidth
        maxWidth='lg'
        BackdropProps={{
          sx: {
            backgroundColor: 'rgba(7, 10, 25, 0.65)',
            backdropFilter: 'blur(8px)'
          }
        }}
        PaperProps={{
          sx: {
            borderRadius: '16px',
            boxShadow: '0 25px 80px rgba(0, 0, 0, 0.4)',
            backgroundImage: 'none'
          }
        }}
      >
        <DialogContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', mb: 2 }}>
            <IconButton onClick={handleClose} aria-label='close' size='small'>
              <i className='tabler-x' />
            </IconButton>
          </Box>
          {selectedProgram && (
            <ProgramDetailsView
              programData={selectedProgram}
              onClose={handleClose}
              onStatusChange={refresh}
            />
          )}
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={deleteDialogOpen}
        itemName={
          programToDelete
            ? (locale === 'ar' ? programToDelete.nameAr : programToDelete.name)?.trim() ||
              programToDelete.programNumber ||
              '—'
            : ''
        }
        message={
          t.deleteCascadeWarning ||
          'Deleting <strong>{itemName}</strong> will also delete all linked sessions and certificates. This action cannot be undone.'
        }
        maxWidth='sm'
        deleting={deleting}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleConfirmDelete}
      />
    </Box>
  )
}

export default ProgramsList
