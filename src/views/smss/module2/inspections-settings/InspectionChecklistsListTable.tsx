/* eslint-disable */
'use client'

import { useState, useMemo, useEffect, forwardRef, useImperativeHandle } from 'react'

import {
  Box,
  Typography,
  Button,
  Chip,
  IconButton,
  Tooltip,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Snackbar,
  Alert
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

import { useParams } from 'next/navigation'
import { useDictionary } from '@/contexts/DictionaryContext'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

import InspectionChecklistForm from './InspectionChecklistForm'
import FilterContainer from '@/components/ssmsComponents/FilterContainer'
import InspectionChecklistItemsSettings from './InspectionChecklistItemsSettings'

import type {
  InspectionChecklistsDataType
} from '@/services/operations-safety-services/inspections'
import {
  deleteInspectionChecklist,
  getInspectionChecklists
} from '@/services/operations-safety-services/inspections'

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

export interface InspectionChecklistsTableHandle {
  openAddForm: () => void
}

const InspectionChecklistsListTable = forwardRef<InspectionChecklistsTableHandle, object>((_props, ref) => {
  useImperativeHandle(ref, () => ({
    openAddForm: () => {
      setFormMode('add')
      setFormInitialData(null)
      setFormOpen(true)
    }
  }))
  const { lang } = useParams()
  const dictionary = useDictionary()
  const langValue = Array.isArray(lang) ? lang[0] : lang

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [data, setData] = useState<InspectionChecklistsDataType[]>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [isActiveFilter, setIsActiveFilter] = useState('')
  const columnHelper = createColumnHelper<InspectionChecklistsDataType>()

  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 7 })
  const [totalCount, setTotalCount] = useState(0)

  const [formOpen, setFormOpen] = useState(false)
  const [formMode, setFormMode] = useState<'add' | 'edit'>('add')
  const [formInitialData, setFormInitialData] = useState<InspectionChecklistsDataType | null>(null)

  const [viewItemsOpen, setViewItemsOpen] = useState(false)
  const [viewItemsId, setViewItemsId] = useState<string>('')
  const [viewItemsName, setViewItemsName] = useState<string>('')

  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean
    item: { id: string; name: string } | null
    deleting: boolean
  }>({ open: false, item: null, deleting: false })

  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const showSnackbar = (message: string, severity: 'success' | 'error') =>
    setSnackbar({ open: true, message, severity })

  const fetchInspectionChecklists = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await getInspectionChecklists({
        Page: pagination.pageIndex + 1,
        PageSize: pagination.pageSize,
        SearchTerm: globalFilter,
        isActive: isActiveFilter ? isActiveFilter === 'true' : undefined
      })
      setData(response.items)
      setTotalCount(response.totalCount || 0)
    } catch (error) {
      console.error('Failed to fetch inspection checklists', error)
      showSnackbar('حدث خطأ أثناء جلب البيانات', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchInspectionChecklists()
  }, [globalFilter, isActiveFilter, pagination.pageIndex, pagination.pageSize])

  const handleDeleteInspectionChecklist = async () => {
    if (!deleteDialog.item) return
    setDeleteDialog(d => ({ ...d, deleting: true }))
    try {
      await deleteInspectionChecklist(deleteDialog.item.id)
      showSnackbar('تم الحذف بنجاح', 'success')
      fetchInspectionChecklists()
      setDeleteDialog({ open: false, item: null, deleting: false })
    } catch (error) {
      console.error('Failed to delete inspection checklist', error)
      showSnackbar('فشلت العملية، يرجى التحقق من البيانات أو الاتصال بالخادم', 'error')
      setDeleteDialog(d => ({ ...d, deleting: false }))
    }
  }

  const columns = useMemo<ColumnDef<InspectionChecklistsDataType, any>[]>(
    () => [
      columnHelper.accessor('nameAr', {
        header: dictionary['module_2'].settings['inspection-checklists']['inspection-checklists-list'],
        cell: ({ row }) => (
          <Typography color='primary.main' variant='body2' sx={{ fontSize: '0.9rem', fontWeight: 600 }}>
            {langValue === 'ar' ? row.original.nameAr : row.original.name}
          </Typography>
        )
      }),
      columnHelper.accessor('source', {
        header: dictionary['module_2'].settings['inspection-checklists']['inspection-checklist-source'],
        cell: ({ row }) => (
          <Typography color='text.primary' variant='body2' sx={{ fontSize: '0.9rem' }}>
            {row.original.source}
          </Typography>
        )
      }),
      columnHelper.accessor('itemsCount', {
        header: dictionary['module_2'].settings['inspection-checklists']['items-count'],
        cell: ({ row }) => (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <i className='ri-list-check-2' style={{ fontSize: 17, color: 'var(--mui-palette-primary-main)' }} />
            <Typography variant='body2' fontWeight={600}>
              {row.original.itemsCount ?? 0}
            </Typography>
          </Box>
        )
      }),
      columnHelper.accessor('createdAt', {
        header: dictionary['module_2'].settings['inspection-checklists']['created-at'],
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
                sx={{
                  color: 'text.secondary',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.25
                }}
              >
                <i className='ri-time-line' style={{ fontSize: 12 }} />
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
        header: dictionary['module_2'].settings['inspection-checklists']['inspection-checklist-status'],
        cell: ({ row }) => (
          <Chip
            label={
              row.original.isActive
                ? dictionary['module_2'].settings['inspection-checklists'].active
                : dictionary['module_2'].settings['inspection-checklists']['not-active']
            }
            size='small'
            color={row.original.isActive ? 'success' : 'default'}
            sx={{ fontWeight: 600, fontSize: '0.72rem' }}
          />
        )
      }),
      columnHelper.display({
        id: 'action',
        header: () => <Box sx={{ textAlign: 'center' }}>{dictionary['navigation'].actions}</Box>,
        cell: ({ row }) => (
          <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
            <Tooltip title={t('view-items', 'View Items')}>
              <IconButton
                size='small'
                color='primary'
                onClick={() => {
                  setViewItemsId(row.original.id)
                  setViewItemsName(langValue === 'ar' ? row.original.nameAr : row.original.name)
                  setViewItemsOpen(true)
                }}
              >
                <i className='ri-eye-line' style={{ fontSize: 16 }} />
              </IconButton>
            </Tooltip>
            <PermissionGate permission={PERMISSIONS.INSPECTIONS.CHECKLISTS_MANAGE}>
              <Tooltip title={t('edit', 'Edit')}>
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
              <Tooltip title={t('delete', 'Delete')}>
                <IconButton
                  size='small'
                  color='error'
                  onClick={() =>
                    setDeleteDialog({
                      open: true,
                      item: { id: row.original.id, name: langValue === 'ar' ? row.original.nameAr : row.original.name },
                      deleting: false
                    })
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

  const t = (key: string, fallback: string) => {
    const dict = dictionary['module_2'].settings['inspection-checklists'] as unknown as Record<string, string>
    return dict[key] ?? fallback
  }

  const shared = (key: string, fallback: string) => {
    const dict = dictionary['shared'] as unknown as Record<string, string>
    return dict[key] ?? fallback
  }

  const activeFilterCount = (globalFilter ? 1 : 0) + (isActiveFilter ? 1 : 0)

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      <FilterContainer
        searchValue={globalFilter}
        onSearchChange={value => {
          setGlobalFilter(value)
          setPagination(p => ({ ...p, pageIndex: 0 }))
        }}
        searchPlaceholder={dictionary['module_2'].settings['inspection-checklists']['inspection-checklists-search']}
        onRefresh={fetchInspectionChecklists}
        loading={loading}
        activeFilterCount={activeFilterCount}
        onClearAll={() => setGlobalFilter('')}
        filtersLabel={t('filter-label', 'Filters')}
        clearAllLabel={t('clear-all', 'Clear all')}
        refreshLabel={shared('Refresh', 'Refresh')}
      >
        <FormControl size='small' sx={{ minWidth: 160 }}>
          <InputLabel id='is-active-label'>{dictionary['module_2'].settings['inspection-checklists']['active-status']}</InputLabel>
          <Select
            labelId='is-active-label'
            value={isActiveFilter}
            label={dictionary['module_2'].settings['inspection-checklists']['active-status']}
            onChange={e => {
              setIsActiveFilter(e.target.value)
              setPagination(p => ({ ...p, pageIndex: 0 }))
            }}
            sx={{ borderRadius: '10px' }}
          >
            <MenuItem value=''>{shared('All', 'All')}</MenuItem>
            <MenuItem value='true'>{dictionary['module_2'].settings['inspection-checklists']['active']}</MenuItem>
            <MenuItem value='false'>{dictionary['module_2'].settings['inspection-checklists']['not-active']}</MenuItem>
          </Select>
        </FormControl>
      </FilterContainer>

      {/* Table */}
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
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, justifyContent: header.column.id === 'action' ? 'center' : 'flex-start', cursor: header.column.getCanSort() ? 'pointer' : 'default' }}>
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
                  <TableCell colSpan={table.getVisibleFlatColumns().length} align='center' sx={{ py: 6 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
                      <i
                        className='ri-error-warning-line'
                        style={{ fontSize: 20, color: 'var(--mui-palette-error-main)' }}
                      />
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
                      <i
                        className='ri-list-check-3'
                        style={{ fontSize: 40, color: 'var(--mui-palette-text-disabled)' }}
                      />
                      <Typography variant='body2' color='text.secondary' fontWeight={600}>
                        {dictionary['shared'].No_data_available}
                      </Typography>
                      <Typography variant='caption' color='text.disabled'>
                        {t('no-items-hint', 'Start by adding your first checklist')}
                      </Typography>
                    </Box>
                  </TableCell>
                </TableRow>
              ) : (
                table
                  .getRowModel()
                  .rows.map(row => (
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
          labelRowsPerPage={'Rows per page'}
          labelDisplayedRows={({ from, to, count }) =>
            `${from}–${to} ${dictionary['shared']?.of ?? 'of'} ${count !== -1 ? count : `more than ${to}`}`
          }
          sx={{ borderTop: '1px solid', borderColor: 'divider' }}
        />
      </Paper>

      {/* Form dialog (add/edit) */}
      <InspectionChecklistForm
        open={formOpen}
        setOpen={setFormOpen}
        mode={formMode}
        initialData={formInitialData as any}
        onSuccess={() => {
          showSnackbar(
            formMode === 'add' ? 'تمت الإضافة بنجاح' : 'تم التحديث بنجاح',
            'success'
          )
          fetchInspectionChecklists()
        }}
      />

      {/* View items dialog */}
      <InspectionChecklistItemsSettings
        open={viewItemsOpen}
        setOpen={setViewItemsOpen}
        checklistId={viewItemsId}
        checklistName={viewItemsName}
      />

      {/* Delete confirmation dialog */}
      <Dialog
        open={deleteDialog.open}
        onClose={() => !deleteDialog.deleting && setDeleteDialog({ open: false, item: null, deleting: false })}
        maxWidth='xs'
        fullWidth
        slotProps={{ paper: { sx: { borderRadius: '16px' } } }}
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          {t('delete-title', 'Delete Checklist')}
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            {t('delete-message', 'Are you sure you want to delete this checklist?')}
          </DialogContentText>
          {deleteDialog.item && (
            <Box
              sx={{
                mt: 2,
                p: 1.5,
                borderRadius: '10px',
                bgcolor: 'warning.lighter',
                border: '1px solid',
                borderColor: 'warning.light'
              }}
            >
              <Typography variant='body2' color='warning.dark' fontWeight={600}>
                {deleteDialog.item.name}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
          <Button
            variant='outlined'
            onClick={() => setDeleteDialog({ open: false, item: null, deleting: false })}
            disabled={deleteDialog.deleting}
            sx={{ borderRadius: '10px' }}
          >
            {dictionary['module_2'].settings['inspection-checklists'].cancel}
          </Button>
          <Button
            variant='contained'
            color='error'
            onClick={handleDeleteInspectionChecklist}
            disabled={deleteDialog.deleting}
            startIcon={deleteDialog.deleting ? <CircularProgress size={14} color='inherit' /> : undefined}
            sx={{ borderRadius: '10px' }}
          >
            {deleteDialog.deleting
              ? dictionary['module_2'].settings['inspection-checklists'].saving
              : t('delete', 'Delete')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar(s => ({ ...s, open: false }))}
          sx={{ borderRadius: '12px' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

    </Box>
  )
})

export default InspectionChecklistsListTable
