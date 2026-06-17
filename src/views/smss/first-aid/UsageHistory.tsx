'use client'

import { useState, useEffect, useMemo, useCallback, useRef } from 'react'

import { useRouter, useParams } from 'next/navigation'

import classNames from 'classnames'
import { HeartPulse } from 'lucide-react'

import Typography from '@mui/material/Typography'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import TablePagination from '@mui/material/TablePagination'
import type { TextFieldProps } from '@mui/material/TextField'

import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getSortedRowModel
} from '@tanstack/react-table'
import type { ColumnDef } from '@tanstack/react-table'
import Box from '@mui/material/Box'

import { useSettings } from '@/@core/hooks/useSettings'
import { useDictionary } from '@/contexts/DictionaryContext'
import tableStyles from '@core/styles/table.module.css'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'
import PrintTableModal from '@/components/ssmsComponents/PritableModal'
import { useAppPermission } from '@/hooks/usePermissions'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

import type { FirstAidUsage } from '@/services/firstAidService'
import { getUsagesPaged } from '@/services/firstAidService'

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

type Props = { boxId: string }

const UsageHistory = ({ boxId }: Props) => {
  const dictionary = useDictionary()
  const { settings } = useSettings()
  const router = useRouter()
  const params = useParams()
  const { lang: locale } = params
  const { hasPermission } = useAppPermission()

  const t = dictionary['first_aid']
  const tableRef = useRef<HTMLDivElement>(null)

  const [data, setData] = useState<FirstAidUsage[]>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [totalCount, setTotalCount] = useState(0)

  const loadUsages = useCallback(() => {
    getUsagesPaged({ page: page + 1, pageSize, boxId, searchTerm: globalFilter || undefined })
      .then(res => {
        setData(res.items ?? [])
        setTotalCount(res.totalCount ?? 0)
      })
      .catch(() => { setData([]); setTotalCount(0) })
  }, [boxId, page, pageSize, globalFilter])

  useEffect(() => {
    loadUsages()
  }, [loadUsages])

  const handleSearchChange = (value: string | number) => {
    setGlobalFilter(String(value))
    setPage(0)
  }

  const columnHelper = createColumnHelper<FirstAidUsage>()

  const columns = useMemo<ColumnDef<FirstAidUsage, any>[]>(
    () => [
      columnHelper.accessor('usageDate', {
        header: t.usage.fields.usage_date,
        cell: ({ row }) => <Typography>{new Date(row.original.usageDate).toLocaleString()}</Typography>
      }),
      columnHelper.accessor('isEmployee', {
        header: t.usage.person_type,
        cell: ({ row }) => (
          <Chip
            label={row.original.isEmployee ? t.usage.employee : t.usage.external}
            color={row.original.isEmployee ? 'primary' : 'default'}
            size='small'
            variant='tonal'
          />
        )
      }),
      columnHelper.accessor('employeeName', {
        header: t.usage.fields.employee,
        cell: ({ row }) => (
          <Typography>
            {row.original.isEmployee
              ? (locale === 'ar' ? (row.original.employeeNameAr || row.original.employeeName) : row.original.employeeName)
              : (locale === 'ar' ? (row.original.injuredPersonNameAr || row.original.injuredPersonName) : row.original.injuredPersonName)}
          </Typography>
        )
      }),
      columnHelper.accessor('itemsUsed', {
        header: t.usage.fields.items_used,
        cell: ({ row }) => (
          <div className='flex flex-col gap-1'>
            {row.original.itemsUsed.map((item, i) => (
              <Typography key={i} variant='body2'>
                {locale === 'ar' ? (item.itemNameAr || item.itemName) : item.itemName} × {item.quantity}
              </Typography>
            ))}
          </div>
        )
      }),
      columnHelper.accessor('notes', {
        header: t.usage.fields.notes,
        cell: ({ row }) => (
          <Typography variant='body2' color='text.secondary'>
            {row.original.notes ?? '—'}
          </Typography>
        )
      }),
      columnHelper.accessor('createdByName', {
        header: t.usage.fields.created_by,
        cell: ({ row }) => (
          <Typography variant='body2'>
            {locale === 'ar' ? (row.original.createdByNameAr || row.original.createdByName) : row.original.createdByName}
          </Typography>
        )
      })
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, locale]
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

  if (!hasPermission(PERMISSIONS.FIRST_AID.VIEW)) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: 2 }}>
        <i className='ri-lock-2-line' style={{ fontSize: 56, color: 'var(--mui-palette-text-disabled)' }} />
        <Typography variant='h5' color='text.secondary' fontWeight={600}>
          {t.access_denied.title}
        </Typography>
        <Typography color='text.secondary' textAlign='center'>
          {t.access_denied.view_history}
        </Typography>
        <Button variant='outlined' onClick={() => router.back()}>
          {t.access_denied.go_back}
        </Button>
      </Box>
    )
  }

  return (
    <div className='flex bs-full justify-center'>
      <div
        className={classNames(
          'flex bs-full items-start justify-center flex-1 relative md:!min-is-[unset] [background:var(--c1-bg-linear)]',
          { 'border-ie': settings.skin === 'bordered' }
        )}
      >
        <div className='flex flex-1 flex-col'>
          <div className='px-8 py-4 mb-6 bg-[var(--mui-palette-primary-lighterOpacity)]'>
            <div className='flex justify-between items-center'>
              <div className='flex items-center gap-3'>
                <Button
                  variant='text'
                  color='inherit'
                  startIcon={<i className='ri-arrow-left-line' />}
                  onClick={() => router.push(`/${locale}/first-aid/boxes/${boxId}`)}
                  sx={{ minWidth: 'unset', px: 1, mr: 1 }}
                />
                <div className='flex items-start justify-center aspect-square w-14 p-3 bg-[var(--mui-palette-primary-main)] rounded-full'>
                  <HeartPulse className='w-8 h-8 text-[var(--mui-palette-primary-contrastText)]' />
                </div>
                <h1 className='text-3xl font-bold text-[var(--mui-palette-text-primary)]'>{t.usage.history_title}</h1>
              </div>
              <Button
                variant='contained'
                color='primary'
                onClick={() => router.push(`/${locale}/first-aid/boxes/${boxId}/use`)}
              >
                {t.usage.title}
              </Button>
            </div>
          </div>

          <div className='p-6 pt-0'>
            <Card sx={{ boxShadow: 0 }}>
              <CardHeader
                title={t.usage.history_title}
                action={
                  <div className='flex items-center gap-2'>
                    <DebouncedInput
                      value={globalFilter ?? ''}
                      onChange={handleSearchChange}
                      placeholder={t.usage.search_placeholder}
                      className='min-w-[200px]'
                    />
                    <OpenDialogOnElementClick
                      element={Button}
                      elementProps={{
                        variant: 'outlined',
                        color: 'secondary',
                        startIcon: <i className='ri-printer-line' />,
                        className: 'min-w-[120px]',
                        children: dictionary['shared'].Export
                      }}
                      dialog={PrintTableModal}
                      dialogProps={{ tableRef }}
                    />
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
    </div>
  )
}

export default UsageHistory
