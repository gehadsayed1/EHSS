'use client'

import { useState, useEffect, useMemo, useRef } from 'react'

import { useRouter, useParams } from 'next/navigation'

import classNames from 'classnames'
import { HeartPulse } from 'lucide-react'

import Typography from '@mui/material/Typography'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import type { TextFieldProps } from '@mui/material/TextField'

import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFacetedMinMaxValues
} from '@tanstack/react-table'
import { rankItem } from '@tanstack/match-sorter-utils'
import type { ColumnDef, FilterFn } from '@tanstack/react-table'
import type { RankingInfo } from '@tanstack/match-sorter-utils'

import { useSettings } from '@/@core/hooks/useSettings'
import { useDictionary } from '@/contexts/DictionaryContext'
import tableStyles from '@core/styles/table.module.css'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'
import PrintTableModal from '@/components/ssmsComponents/PritableModal'

import type { FirstAidUsage } from '@/services/firstAidService'
import { getBoxUsages } from '@/services/firstAidService'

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

  const t = dictionary['first_aid']
  const tableRef = useRef<HTMLDivElement>(null)

  const [data, setData] = useState<FirstAidUsage[]>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [rowSelection, setRowSelection] = useState({})

  useEffect(() => {
    getBoxUsages(boxId)
      .then(setData)
      .catch(() => setData([]))
  }, [boxId])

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
            {row.original.isEmployee ? row.original.employeeName : row.original.injuredPersonName}
          </Typography>
        )
      }),
      columnHelper.accessor('itemsUsed', {
        header: t.usage.fields.items_used,
        cell: ({ row }) => (
          <div className='flex flex-col gap-1'>
            {row.original.itemsUsed.map((item, i) => (
              <Typography key={i} variant='body2'>
                {item.itemName} × {item.quantity}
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
        cell: ({ row }) => <Typography variant='body2'>{row.original.createdByName}</Typography>
      })
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t]
  )

  const table = useReactTable({
    data,
    columns,
    filterFns: { fuzzy: fuzzyFilter },
    state: { rowSelection, globalFilter },
    initialState: { pagination: { pageSize: 8 } },
    enableRowSelection: true,
    globalFilterFn: fuzzyFilter,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    onGlobalFilterChange: setGlobalFilter,
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    getFacetedMinMaxValues: getFacetedMinMaxValues()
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
          <div className='px-8 py-4 mb-6 bg-[var(--mui-palette-primary-lighterOpacity)]'>
            <div className='flex justify-between items-center'>
              <div className='flex items-center gap-3'>
                <div className='flex items-start justify-center aspect-square w-14 p-3 bg-[var(--mui-palette-primary-main)] rounded-full'>
                  <HeartPulse className='w-8 h-8 text-[var(--mui-palette-primary-contrastText)]' />
                </div>
                <h1 className='text-3xl font-bold text-[var(--mui-palette-text-primary)]'>{t.usage.history_title}</h1>
              </div>
              <div className='flex gap-2'>
                <Button
                  variant='contained'
                  color='primary'
                  onClick={() => router.push(`/${locale}/first-aid/boxes/${boxId}/use`)}
                >
                  {t.usage.title}
                </Button>
                <Button
                  variant='outlined'
                  color='secondary'
                  onClick={() => router.push(`/${locale}/first-aid/boxes/${boxId}`)}
                >
                  {dictionary['shared'].mainPage}
                </Button>
              </div>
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
                      onChange={value => setGlobalFilter(String(value))}
                      placeholder={t.usage.search_placeholder}
                      className='min-w-[200px]'
                    />
                    <OpenDialogOnElementClick
                      element={Button}
                      elementProps={{
                        variant: 'outlined',
                        color: 'secondary',
                        startIcon: <i className='ri-upload-2-line' />,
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
                  {table.getFilteredRowModel().rows.length === 0 ? (
                    <tbody>
                      <tr>
                        <td colSpan={table.getVisibleFlatColumns().length} className='text-center'>
                          {dictionary['shared'].No_data_available}
                        </td>
                      </tr>
                    </tbody>
                  ) : (
                    <tbody>
                      {table
                        .getRowModel()
                        .rows.slice(0, table.getState().pagination.pageSize)
                        .map(row => (
                          <tr key={row.id} className={classNames({ selected: row.getIsSelected() })}>
                            {row.getVisibleCells().map(cell => (
                              <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
                            ))}
                          </tr>
                        ))}
                    </tbody>
                  )}
                </table>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

export default UsageHistory
