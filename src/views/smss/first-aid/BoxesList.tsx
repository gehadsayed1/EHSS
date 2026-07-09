'use client'

import { useState, useEffect, useMemo, useCallback, useRef } from 'react'

import { useRouter, useParams } from 'next/navigation'

import classNames from 'classnames'
import { HeartPulse, Trash2 } from 'lucide-react'

import Typography from '@mui/material/Typography'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import TablePagination from '@mui/material/TablePagination'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import type { TextFieldProps } from '@mui/material/TextField'

import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getSortedRowModel
} from '@tanstack/react-table'
import type { ColumnDef } from '@tanstack/react-table'

import { useSettings } from '@/@core/hooks/useSettings'
import { useDictionary } from '@/contexts/DictionaryContext'
import tableStyles from '@core/styles/table.module.css'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'
import ConfirmDialog from '@/components/ssmsComponents/ConfirmDialog'
import PrintTableModal from '@/components/ssmsComponents/PritableModal'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import ExportButton from '@/components/shared/ExportButton'
import { boxExportColumns } from '@/utils/exportColumns'
import useBase64Img from '@/hooks/companyDataModule/useBase64Img'

import type { FirstAidBox } from '@/services/firstAidService'
import { getBoxesPaged, deleteBox, getBox } from '@/services/firstAidService'
import EditBoxDialog from './EditBoxDialog'
import BoxExportDialog from './BoxExportDialog'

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

  useEffect(() => setValue(initialValue), [initialValue])

  useEffect(() => {
    const timeout = setTimeout(() => onChange(value), debounce)

    return () => clearTimeout(timeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  return <TextField {...props} value={value} onChange={e => setValue(e.target.value)} size='small' />
}

const toggleGroupSx = {
  borderRadius: '100px',
  overflow: 'hidden',
  '& .MuiToggleButton-root': {
    borderColor: 'var(--mui-palette-divider)',
    textTransform: 'none',
    fontSize: '0.875rem'
  },
  '& .MuiToggleButton-root:first-of-type': { borderRadius: '100px 0 0 100px' },
  '& .MuiToggleButton-root:last-of-type': { borderRadius: '0 100px 100px 0' }
}

type ActiveFilter = 'all' | 'active' | 'inactive'

const BoxesList = () => {
  const dictionary = useDictionary()
  const { settings } = useSettings()
  const router = useRouter()
  const params = useParams()
  const { lang: locale } = params

  const t = dictionary['first_aid']
  const tableRef = useRef<HTMLDivElement>(null)
  const printRef = useRef<HTMLDivElement>(null)
  const { base64: companyLogo } = useBase64Img()

  const [data, setData] = useState<FirstAidBox[]>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [activeFilter, setActiveFilter] = useState<ActiveFilter>('all')
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [totalCount, setTotalCount] = useState(0)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [editBoxId, setEditBoxId] = useState<string | null>(null)
  const [exportDialogOpen, setExportDialogOpen] = useState(false)
  const [exportBox, setExportBox] = useState<FirstAidBox | null>(null)

  const loadBoxes = useCallback(() => {
    const isActive = activeFilter === 'active' ? true : activeFilter === 'inactive' ? false : undefined

    getBoxesPaged({ page: page + 1, pageSize, searchTerm: globalFilter || undefined, isActive })
      .then(res => {
        setData(res.items ?? [])
        setTotalCount(res.totalCount ?? 0)
      })
      .catch(() => { setData([]); setTotalCount(0) })
  }, [page, pageSize, globalFilter, activeFilter])

  useEffect(() => {
    loadBoxes()
  }, [loadBoxes])

  const handleFilterChange = (_: unknown, v: ActiveFilter | null) => {
    if (v === null) return
    setActiveFilter(v)
    setPage(0)
  }

  const handleSearchChange = (value: string | number) => {
    setGlobalFilter(String(value))
    setPage(0)
  }

  const handleDelete = useCallback(
    async (id: string) => {
      await deleteBox(id)
      loadBoxes()
    },
    [loadBoxes]
  )

  const columnHelper = createColumnHelper<FirstAidBox>()

  const columns = useMemo<ColumnDef<FirstAidBox, any>[]>(
    () => [
      columnHelper.accessor('boxNumber', {
        header: t.boxes.box_number,
        cell: ({ row }) => (
          <Typography
            className='font-medium text-primary cursor-pointer'
            onClick={() => router.push(`/${locale}/first-aid/boxes/${row.original.id}`)}
          >
            {row.original.boxNumber}
          </Typography>
        )
      }),
      columnHelper.accessor('locationName', {
        header: t.boxes.location,
        cell: ({ row }) => (
          <Typography>
            {locale === 'ar'
              ? (row.original.locationNameAr || row.original.locationName)
              : row.original.locationName}
          </Typography>
        )
      }),
      columnHelper.accessor('responsibleUserName', {
        header: t.boxes.responsible,
        cell: ({ row }) => (
          <Typography>
            {locale === 'ar'
              ? (row.original.responsibleUserNameAr || row.original.responsibleUserName)
              : row.original.responsibleUserName}
          </Typography>
        )
      }),
      columnHelper.accessor('lastInspectionDate', {
        header: t.boxes.last_inspection,
        cell: ({ row }) => <Typography>{new Date(row.original.lastInspectionDate).toLocaleDateString()}</Typography>
      }),
      columnHelper.accessor('isActive', {
        header: t.boxes.status,
        cell: ({ row }) => (
          <Chip
            label={row.original.isActive ? t.boxes.active : t.boxes.inactive}
            color={row.original.isActive ? 'success' : 'default'}
            size='small'
            variant='tonal'
          />
        )
      }),
      columnHelper.accessor('id', {
        header: t.boxes.action,
        cell: ({ row }) => (
          <div className='flex items-center gap-1'>
            <IconButton
              className='text-primary'
              size='small'
              onClick={() => router.push(`/${locale}/first-aid/boxes/${row.original.id}`)}
            >
              <i className='ri-eye-line text-[20px]' />
            </IconButton>
            <IconButton
              className='text-secondary'
              size='small'
              title={dictionary['shared'].Export}
              onClick={async () => {
                const fullBox = await getBox(row.original.id)

                setExportBox(fullBox)
                setExportDialogOpen(true)
              }}
            >
              <i className='ri-printer-line text-[20px]' />
            </IconButton>
            <PermissionGate permission={PERMISSIONS.FIRST_AID.MANAGE}>
              <IconButton
                className='text-warning'
                size='small'
                onClick={() => {
                  setEditBoxId(row.original.id)
                  setEditDialogOpen(true)
                }}
              >
                <i className='ri-edit-box-line text-[20px]' />
              </IconButton>
            </PermissionGate>
            <PermissionGate permission={PERMISSIONS.FIRST_AID.DELETE}>
              <OpenDialogOnElementClick
                element={IconButton}
                elementProps={{
                  className: 'text-error',
                  size: 'small',
                  children: <Trash2 size={18} />
                }}
                dialog={ConfirmDialog}
                dialogProps={{
                  title: t.boxes.actions.deleteTitle,
                  description: t.boxes.actions.deleteDescription,
                  onConfirm: () => handleDelete(row.original.id),
                  icon: Trash2,
                  btnColor: 'error'
                }}
              />
            </PermissionGate>
          </div>
        )
      })
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [locale, t, handleDelete]
  )

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    manualPagination: true,
    manualFiltering: true,
    rowCount: totalCount,
    filterFns: {
      fuzzy: () => true
    }
  })

  return (
    <div className='flex bs-full justify-center'>
      <div
        className={classNames(
          'flex bs-full items-start justify-center flex-1 relative md:!min-is-[unset] [background:var(--c1-bg-linear)]',
          { 'border-ie': settings.skin === 'bordered' }
        )}
      >
        <div className='flex flex-1 flex-col'>
          <div className='text-center px-8 py-4 mb-8 bg-[var(--mui-palette-primary-lighterOpacity)]'>
            <div className='flex justify-start items-center gap-[8px]'>
              <div className='flex items-start justify-center aspect-square w-14 p-3 bg-[var(--mui-palette-primary-main)] rounded-full'>
                <HeartPulse className='w-8 h-8 text-[var(--mui-palette-primary-contrastText)]' />
              </div>
              <div>
                <h1 className='text-3xl font-bold text-[var(--mui-palette-text-primary)]'>{t.boxes.title}</h1>
              </div>
            </div>
          </div>

          <div className='grid grid-cols-1 gap-5 p-6 pt-0 m-auto flex-1 w-full'>
            <Card sx={{ boxShadow: 0, width: '100%' }}>
              <CardHeader
                title={t.boxes.list_title}
                className='flex flex-wrap gap-4'
                action={
                  <div className='flex items-center gap-2 flex-wrap'>
                    <ToggleButtonGroup
                      value={activeFilter}
                      exclusive
                      size='small'
                      onChange={handleFilterChange}
                      sx={toggleGroupSx}
                    >
                      <ToggleButton value='all'>{t.boxes.filter_all}</ToggleButton>
                      <ToggleButton value='active'>{t.boxes.active}</ToggleButton>
                      <ToggleButton value='inactive'>{t.boxes.inactive}</ToggleButton>
                    </ToggleButtonGroup>
                    <DebouncedInput
                      value={globalFilter ?? ''}
                      onChange={handleSearchChange}
                      placeholder={t.boxes.search_placeholder}
                      className='min-w-[200px]'
                    />
                    <div className='flex items-center gap-2'>
                      <PermissionGate permission={PERMISSIONS.FIRST_AID.CREATE}>
                        <Button
                          variant='contained'
                          color='primary'
                          className='min-w-[140px]'
                          onClick={() => router.push(`/${locale}/first-aid/boxes/create`)}
                        >
                          {t.boxes.actions.create}
                        </Button>
                      </PermissionGate>
                      <ExportButton
                        fetcher={async () => {
                          const result = await getBoxesPaged({ pageSize: 10000 })
                          return result.items || []
                        }}
                        columns={boxExportColumns}
                        filename='first-aid-boxes'
                        sheetName='Boxes'
                        rtl={locale === 'ar'}
                        iconOnly
                        permission={PERMISSIONS.EXPORT.ANY}
                      />
                      <OpenDialogOnElementClick
                        element={Button}
                        elementProps={{
                          variant: 'outlined',
                          color: 'secondary',
                          startIcon: <i className='ri-printer-line' />,
                          className: 'min-w-[140px]',
                          children: dictionary['shared'].Export
                        }}
                        dialog={PrintTableModal}
                        dialogProps={{ tableRef: printRef }}
                      />
                    </div>
                  </div>
                }
              />

              <div className='overflow-x-auto' ref={tableRef}>
                <table className={tableStyles.table}>
                  <thead>
                    {table.getHeaderGroups().map(headerGroup => (
                      <tr key={headerGroup.id}>
                        {headerGroup.headers.map(header => (
                          <th key={header.id}>
                            {header.isPlaceholder ? null : (
                              <div
                                className={classNames({
                                  'flex items-center': header.column.getIsSorted(),
                                  'cursor-pointer select-none': header.column.getCanSort()
                                })}
                                onClick={header.column.getToggleSortingHandler()}
                              >
                                {flexRender(header.column.columnDef.header, header.getContext())}
                                {{
                                  asc: <i className='ri-arrow-up-s-line text-xl' />,
                                  desc: <i className='ri-arrow-down-s-line text-xl' />
                                }[header.column.getIsSorted() as 'asc' | 'desc'] ?? null}
                              </div>
                            )}
                          </th>
                        ))}
                      </tr>
                    ))}
                  </thead>
                  {data.length === 0 ? (
                    <tbody>
                      <tr>
                        <td colSpan={columns.length} className='text-center'>
                          {dictionary['shared'].No_data_available}
                        </td>
                      </tr>
                    </tbody>
                  ) : (
                    <tbody>
                      {table.getRowModel().rows.map(row => (
                        <tr key={row.id}>
                          {row.getVisibleCells().map(cell => (
                            <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  )}
                </table>
              </div>

              <TablePagination
                component='div'
                count={totalCount}
                page={page}
                rowsPerPage={pageSize}
                rowsPerPageOptions={[10, 25, 50]}
                labelRowsPerPage={dictionary['shared'].Rows_Per_Page}
                labelDisplayedRows={({ from, to, count }) => `${from}–${to} ${dictionary['shared'].of} ${count}`}
                onPageChange={(_, newPage) => setPage(newPage)}
                onRowsPerPageChange={e => {
                  setPageSize(parseInt(e.target.value, 10))
                  setPage(0)
                }}
              />
            </Card>
          </div>
        </div>
      </div>

      <BoxExportDialog
        open={exportDialogOpen}
        box={exportBox}
        onClose={() => {
          setExportDialogOpen(false)
          setExportBox(null)
        }}
      />

      <EditBoxDialog
        open={editDialogOpen}
        id={editBoxId}
        onClose={() => {
          setEditDialogOpen(false)
          setEditBoxId(null)
        }}
        onSuccess={loadBoxes}
      />

      {/* Hidden print-friendly content for
       */}
      <div style={{ position: 'absolute', left: '-9999px', top: 0, overflow: 'hidden', height: 0 }}>
        <div ref={printRef} style={{ width: '100%', direction: locale === 'ar' ? 'rtl' : 'ltr', padding: '20px', fontFamily: 'Cairo, sans-serif', boxSizing: 'border-box' }}>
          <style>{`html, body { overflow-x: hidden !important; margin: 0 !important; padding: 0 !important; box-sizing: border-box; }`}</style>
          <div style={{ marginBottom: '20px', paddingBottom: '14px', borderBottom: '2px solid #32475c', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            {/* Logo + brand */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <img src={companyLogo || '/images/logos/SSMS_Logo.png'} alt='Logo' style={{ height: '125px', width: 'auto' }} />
              <div style={{ width: '2px', height: '48px', background: '#32475c', margin: '0 4px' }} />
              <div>
                <p style={{ margin: 0, fontWeight: 900, color: '#32475c', fontSize: '18px', lineHeight: '1' }}>EHSS</p>
                <p style={{ margin: 0, color: '#666', fontSize: '12px', fontWeight: 600 }}>
                  {locale === 'ar' ? 'نظام إدارة السلامة الذكي' : 'Safety Management Smart System'}
                </p>
              </div>
            </div>
            {/* Title + date + count */}
            <div style={{ textAlign: locale === 'ar' ? 'left' : 'right' }}>
              <p style={{ margin: 0, fontWeight: 800, color: '#000', fontSize: '15px' }}>{t.boxes.title}</p>
              <p style={{ margin: '4px 0 0', color: '#666', fontSize: '13px' }}>
                {new Date().toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
              <p style={{ margin: '2px 0 0', color: '#888', fontSize: '12px' }}>{`${t.boxes.list_title} — ${totalCount}`}</p>
            </div>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '15px', tableLayout: 'fixed' }}>
            <thead>
              <tr style={{ background: '#eef2ff' }}>
                {[t.boxes.box_number, t.boxes.location, t.boxes.responsible, t.boxes.last_inspection, t.boxes.status].map((h, i) => (
                  <th key={i} style={{ border: '1px solid #c7d2f0', padding: '12px 16px', fontWeight: 700, color: '#32475c', textAlign: 'inherit', wordBreak: 'break-word' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row, i) => (
                <tr key={row.id} style={{ background: i % 2 === 0 ? '#fff' : '#f8faff' }}>
                  <td style={{ border: '1px solid #e0e6f5', padding: '11px 16px', wordBreak: 'break-word' }}>{row.boxNumber}</td>
                  <td style={{ border: '1px solid #e0e6f5', padding: '11px 16px', wordBreak: 'break-word' }}>
                    {locale === 'ar' ? (row.locationNameAr || row.locationName) : row.locationName}
                  </td>
                  <td style={{ border: '1px solid #e0e6f5', padding: '11px 16px', wordBreak: 'break-word' }}>
                    {locale === 'ar' ? (row.responsibleUserNameAr || row.responsibleUserName) : row.responsibleUserName}
                  </td>
                  <td style={{ border: '1px solid #e0e6f5', padding: '11px 16px', wordBreak: 'break-word' }}>
                    {new Date(row.lastInspectionDate).toLocaleDateString()}
                  </td>
                  <td style={{ border: '1px solid #e0e6f5', padding: '11px 16px' }}>
                    <span style={{ display: 'inline-block', padding: '3px 12px', borderRadius: '4px', fontSize: '13px', fontWeight: 600, background: row.isActive ? '#e6f4ea' : '#f1f1f1', color: row.isActive ? '#1e7e34' : '#666' }}>
                      {row.isActive ? t.boxes.active : t.boxes.inactive}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default BoxesList
