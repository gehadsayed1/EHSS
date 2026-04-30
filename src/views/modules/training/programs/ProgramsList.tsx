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
  InputBase
} from '@mui/material'
import type { TextFieldProps } from '@mui/material/TextField'
import { createColumnHelper, flexRender, getCoreRowModel, useReactTable, getFilteredRowModel } from '@tanstack/react-table'
import type { FilterFn } from '@tanstack/react-table'
import { rankItem } from '@tanstack/match-sorter-utils'
import type { RankingInfo } from '@tanstack/match-sorter-utils'
import { toast } from 'react-hot-toast'

import { useDictionary } from '@/contexts/DictionaryContext'
import { useTrainingPrograms } from '@/hooks/useTrainingPrograms'
import { deleteProgram } from '@/services/training/programs'
import type { TrainingProgram } from '@/types/training'
import { ProgramStatus } from '@/types/training'
import ProgramForm from './ProgramForm'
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

const columnHelper = createColumnHelper<TrainingProgram>()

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

const ProgramsList = () => {
  const { lang: locale } = useParams()
  const dictionary = useDictionary()
  const t = (dictionary as any)?.training?.programs || {}
  const shared = (dictionary as any)?.shared || {}

  const [searchTerm, setSearchTerm] = useState('')
  const [category, setCategory] = useState<string | number>('')
  const [status, setStatus] = useState<string | number>('')
  const [open, setOpen] = useState(false)
  const [selectedProgram, setSelectedProgram] = useState<TrainingProgram | undefined>()
  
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

  const handleClose = () => {
    setOpen(false)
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
        const title = locale === 'ar' ? row.nameAr : row.name

        return (
          <Typography color='text.primary' className='font-medium'>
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
      header: 'Actions',
      cell: info => (
        <Box className='flex items-center'>
          <IconButton size='small' onClick={() => handleEdit(info.row.original)}>
            <i className='ri-edit-box-line' />
          </IconButton>
          <IconButton size='small' color='error' onClick={() => handleDeleteClick(info.row.original)}>
            <i className='ri-delete-bin-7-line' />
          </IconButton>
        </Box>
      )
    })
  ], [t, locale, shared])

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
          <i className='ri-graduation-cap-line' style={{ fontSize: 32, color: 'var(--mui-palette-primary-main)' }} />
          <Box>
            <Typography variant='h3' sx={{ fontWeight: 800, mb: 0.5 }}>
              {t.title || 'Training Programs'}
            </Typography>
            <Typography variant='body2' sx={{ color: 'text.secondary' }}>
              {shared.list || 'Programs List'}
            </Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          <Button
            variant='contained'
            startIcon={<i className='ri-add-line' />}
            onClick={() => {
              setSelectedProgram(undefined)
              setOpen(true)
            }}
            sx={{ borderRadius: 0.5, px: 4, py: 3, fontWeight: 600 }}
          >
            {t.addNew || 'Add Program'}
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
                <i
                  className='ri-search-line'
                  style={{
                    alignSelf: 'flex-start',
                    marginBottom: '10px'
                  }}
                />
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
          value={category}
          onChange={e => {
            const val = e.target.value

            setCategory(val)
            setParams(prev => ({ ...prev, category: val, page: 1 }))
          }}
          SelectProps={{ displayEmpty: true }}
          sx={{
            minWidth: 150,
            '& .MuiOutlinedInput-root': {
              borderRadius: '8px',
              bgcolor: 'action.hover'
            }
          }}
        >
          <MenuItem value=''>All Categories</MenuItem>
          <MenuItem value={2}>Specialized</MenuItem>
          <MenuItem value={0}>Developmental</MenuItem>
          <MenuItem value={1}>Qualifying</MenuItem>
          <MenuItem value={5}>Workshops</MenuItem>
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
            minWidth: 150,
            '& .MuiOutlinedInput-root': {
              borderRadius: '8px',
              bgcolor: 'action.hover'
            }
          }}
        >
          <MenuItem value=''>All Statuses</MenuItem>
          <MenuItem value='Active'>Active</MenuItem>
          <MenuItem value='Inactive'>Inactive</MenuItem>
        </TextField>
      </Box>

      <SharedTable
        table={table}
        loading={loading}
        columnsCount={columns.length}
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

      <DeleteConfirmDialog
        open={deleteDialogOpen}
        itemName={programToDelete ? (locale === 'ar' ? programToDelete.nameAr : programToDelete.name) : ''}
        deleting={deleting}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleConfirmDelete}
      />
    </Box>
  )
}

export default ProgramsList
