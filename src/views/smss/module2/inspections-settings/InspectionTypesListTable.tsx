/* eslint-disable */
'use client'

import { useState, useMemo, useEffect, forwardRef, useImperativeHandle } from 'react'

import {
  Box,
  Chip,
  CircularProgress,
  IconButton,
  Tooltip,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Paper
} from '@mui/material'

import { rankItem } from '@tanstack/match-sorter-utils'
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getFilteredRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFacetedMinMaxValues,
  getPaginationRowModel,
  getSortedRowModel
} from '@tanstack/react-table'
import type { ColumnDef, FilterFn } from '@tanstack/react-table'
import type { RankingInfo } from '@tanstack/match-sorter-utils'

import FilterContainer from '@/components/ssmsComponents/FilterContainer'
import InspectionTypeForm from './InspectionTypeForm'
import { useDictionary } from '@/contexts/DictionaryContext'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import DeleteConfirmDialog from '@/components/dialogs/DeleteConfirmDialog'
import type { InspectionTypesDataType } from '@/services/operations-safety-services/inspections'
import { deleteInspectionType, getInspectionTypes } from '@/services/operations-safety-services/inspections'
import { CalendarRange, Clock } from 'lucide-react'
import { useToast } from '../useToast'
import { useParams } from 'next/navigation'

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

export interface InspectionTypesTableHandle {
  openAddForm: () => void
}

const InspectionTypesListTable = forwardRef<InspectionTypesTableHandle, object>((_props, ref) => {
  const params = useParams()
  const { lang } = params
  const langValue = Array.isArray(lang) ? lang[0] : lang
  const dictionary = useDictionary()

  const { showToast, ToastElement } = useToast()

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [openDeleteDialog, setOpenDeleteDialog] = useState(false)
  const [idToDelete, setIdToDelete] = useState<number | null>(null)
  const [nameToDelete, setNameToDelete] = useState('')
  const [deleting, setDeleting] = useState(false)

  const [data, setData] = useState<InspectionTypesDataType[]>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const columnHelper = createColumnHelper<InspectionTypesDataType>()

  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 7 })
  const [totalCount, setTotalCount] = useState(0)

  const [formOpen, setFormOpen] = useState(false)
  const [formMode, setFormMode] = useState<'add' | 'edit'>('add')
  const [formInitialData, setFormInitialData] = useState<InspectionTypesDataType | null>(null)

  useImperativeHandle(ref, () => ({
    openAddForm: () => {
      setFormMode('add')
      setFormInitialData(null)
      setFormOpen(true)
    }
  }))

  const fetchInspectionTypes = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await getInspectionTypes({
        Page: pagination.pageIndex + 1,
        PageSize: pagination.pageSize,
        SearchTerm: globalFilter
      })
      setData(response.items)
      setTotalCount(response.totalCount || 0)
    } catch (error) {
      console.error('Failed to fetch inspection types', error)
      setError('حدث خطأ أثناء جلب البيانات')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchInspectionTypes()
  }, [globalFilter, pagination.pageIndex, pagination.pageSize])

  const confirmDelete = (id: number, displayName: string) => {
    setIdToDelete(id)
    setNameToDelete(displayName)
    setOpenDeleteDialog(true)
  }

  const handleDeleteInspectionType = async () => {
    if (idToDelete === null) return
    setDeleting(true)
    try {
      await deleteInspectionType(idToDelete)
      setOpenDeleteDialog(false)
      setIdToDelete(null)
      setNameToDelete('')
      fetchInspectionTypes()
    } catch (error) {
      console.error('Failed to fetch inspection types', error)
      showToast('فشلت العملية، يرجى التحقق من البيانات أو الاتصال بالخادم', 'error')
    } finally {
      setDeleting(false)
    }
  }

  const columns = useMemo<ColumnDef<InspectionTypesDataType, any>[]>(
    () => [
      columnHelper.accessor('nameAr', {
        header: dictionary['module_2'].settings['inspection-types']['inspection-types-list'],
        cell: ({ row }) => (
          <Typography color='primary.main' variant='body2' sx={{ fontSize: '0.9rem', fontWeight: 600 }}>
            {langValue === 'ar' ? row.original.nameAr : row.original.name}
          </Typography>
        )
      }),
      columnHelper.accessor('frequencyDays', {
        header: dictionary['module_2'].settings['inspection-types']['inspection-type-frequency-days'],
        cell: ({ row }) => (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 32,
                height: 32,
                borderRadius: '8px',
                bgcolor: 'action.hover'
              }}
            >
              <CalendarRange size={16} />
            </Box>
            <Box>
              <Typography variant='body2' fontWeight={600}>
                {row.original.frequencyDays}
              </Typography>
              <Typography variant='caption' color='text.secondary'>
                {dictionary['module_2'].settings['inspection-types'].day}
              </Typography>
            </Box>
          </Box>
        )
      }),
      columnHelper.accessor('createdAt', {
        header: dictionary['module_2'].settings['inspection-types']['created-at'],
        cell: ({ row }) => {
          const date = new Date(row.original.createdAt)
          const dateObj = new Date(date)
          const currentLocale = langValue === 'ar' ? 'ar-EG' : 'en-US'

          return (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              <Typography variant='body2' sx={{ fontWeight: 600, color: 'text.primary' }}>
                {dateObj.toLocaleDateString(currentLocale, {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric'
                })}
              </Typography>
              <Typography
                variant='caption'
                sx={{ color: 'text.secondary', display: 'flex', alignItems: 'center', gap: 0.25 }}
              >
                <Clock size={14} strokeWidth={2.5} />
                {dateObj.toLocaleTimeString(currentLocale, {
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: true
                })}
              </Typography>
            </Box>
          )
        }
      }),
      columnHelper.accessor('isActive', {
        header: dictionary['module_2'].settings['inspection-types']['inspection-type-status'],
        cell: ({ row }) => (
          <Chip
            label={
              row.original.isActive
                ? dictionary['module_2'].settings['inspection-types'].active
                : dictionary['module_2'].settings['inspection-types']['not-active']
            }
            size='small'
            variant='outlined'
            color={row.original.isActive ? 'success' : 'error'}
          />
        )
      }),
      columnHelper.display({
        id: 'action',
        header: `${dictionary['navigation'].actions}`,
        cell: ({ row }) => (
          <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
            <PermissionGate permission={PERMISSIONS.INSPECTIONS.CHECKLISTS_MANAGE}>
              <Tooltip title={dictionary['module_2'].settings['inspection-types']['edit-inspection-type'] || 'Edit'}>
                <IconButton
                  size='small'
                  color='primary'
                  onClick={() => {
                    setFormMode('edit')
                    setFormInitialData(row.original)
                    setFormOpen(true)
                  }}
                >
                  <i className='ri-edit-line' style={{ fontSize: 16 }} />
                </IconButton>
              </Tooltip>
            </PermissionGate>
            <PermissionGate permission={PERMISSIONS.INSPECTIONS.CHECKLISTS_MANAGE}>
              <Tooltip title={dictionary['shared']?.Delete || 'Delete'}>
                <IconButton
                  size='small'
                  color='error'
                  onClick={() =>
                    confirmDelete(row.original.id, langValue === 'ar' ? row.original.nameAr : row.original.name)
                  }
                >
                  <i className='ri-delete-bin-line' style={{ fontSize: 16 }} />
                </IconButton>
              </Tooltip>
            </PermissionGate>
          </Box>
        ),
        enableSorting: false
      })
    ],
    []
  )

  const table = useReactTable({
    data,
    columns,
    manualFiltering: true,
    manualPagination: true,
    rowCount: totalCount,
    filterFns: { fuzzy: fuzzyFilter },
    state: { globalFilter, pagination },
    onPaginationChange: setPagination,
    globalFilterFn: fuzzyFilter,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getFacetedMinMaxValues: getFacetedMinMaxValues()
  })

  const activeFilterCount = globalFilter ? 1 : 0

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <FilterContainer
        searchValue={globalFilter}
        onSearchChange={value => {
          setGlobalFilter(value)
          setPagination(p => ({ ...p, pageIndex: 0 }))
        }}
        searchPlaceholder={dictionary['module_2'].settings['inspection-types']['inspection-types-search']}
        onRefresh={fetchInspectionTypes}
        loading={loading}
        activeFilterCount={activeFilterCount}
        onClearAll={() => setGlobalFilter('')}
        refreshLabel={dictionary['shared'].Refresh || 'Refresh'}
      />

      <Paper
        elevation={0}
        sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '16px', overflow: 'hidden' }}
      >
        <TableContainer>
          <Table size='small'>
            <TableHead>
              {table.getHeaderGroups().map(headerGroup => (
                <TableRow key={headerGroup.id} sx={{ bgcolor: 'action.hover' }}>
                  {headerGroup.headers.map(header => (
                    <TableCell
                      key={header.id}
                      sx={{ fontWeight: 700, fontSize: '0.8rem', py: 1.5 }}
                      onClick={header.column.getToggleSortingHandler()}
                    >
                      {header.isPlaceholder ? null : (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, cursor: header.column.getCanSort() ? 'pointer' : 'default' }}>
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {{
                            asc: <i className='ri-arrow-up-s-line' style={{ fontSize: 18 }} />,
                            desc: <i className='ri-arrow-down-s-line' style={{ fontSize: 18 }} />
                          }[header.column.getIsSorted() as 'asc' | 'desc'] ?? null}
                        </Box>
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableHead>
            <TableBody>
              {loading && data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={table.getVisibleFlatColumns().length} align='center' sx={{ py: 6 }}>
                    <CircularProgress size={32} />
                  </TableCell>
                </TableRow>
              ) : error ? (
                <TableRow>
                  <TableCell colSpan={table.getVisibleFlatColumns().length} align='center' sx={{ py: 4 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
                      <i className='ri-error-warning-line' style={{ color: 'var(--mui-palette-error-main)' }} />
                      <Typography variant='body2' sx={{ color: 'error.main', fontWeight: 500 }}>
                        {error}
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              ) : data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={table.getVisibleFlatColumns().length} align='center' sx={{ py: 6 }}>
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                      <i className='ri-list-check-3' style={{ fontSize: 40, color: 'var(--mui-palette-text-disabled)' }} />
                      <Typography variant='body2' color='text.secondary' fontWeight={600}>
                        {dictionary['shared'].No_data_available}
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              ) : (
                table.getRowModel().rows.map(row => (
                  <TableRow
                    key={row.id}
                    hover
                    sx={{
                      opacity: loading ? 0.6 : 1,
                      transition: 'opacity 0.2s',
                      '&:last-child td': { borderBottom: 0 }
                    }}
                  >
                    {row.getVisibleCells().map(cell => (
                      <TableCell key={cell.id} sx={{ py: 1.5 }}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component='div'
          count={totalCount}
          page={pagination.pageIndex}
          rowsPerPage={pagination.pageSize}
          onPageChange={(_, page) => table.setPageIndex(page)}
          onRowsPerPageChange={e => {
            table.setPageSize(Number(e.target.value))
          }}
          rowsPerPageOptions={[5, 7, 10, 25]}
          labelRowsPerPage='Rows per page'
          sx={{ borderTop: '1px solid', borderColor: 'divider' }}
        />
      </Paper>

      <InspectionTypeForm
        open={formOpen}
        setOpen={setFormOpen}
        mode={formMode}
        initialData={formInitialData as any}
        onSuccess={() => {
          showToast(formMode === 'add' ? 'تمت الإضافة بنجاح' : 'تم التحديث بنجاح', 'success')
          fetchInspectionTypes()
        }}
      />

      <DeleteConfirmDialog
        open={openDeleteDialog}
        itemName={nameToDelete}
        deleting={deleting}
        onClose={() => setOpenDeleteDialog(false)}
        onConfirm={handleDeleteInspectionType}
      />

      {ToastElement}
    </Box>
  )
})

export default InspectionTypesListTable
