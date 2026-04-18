'use client'

import { useState, useEffect, useMemo, useRef } from 'react'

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
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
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
import ConfirmDialog from '@/components/ssmsComponents/ConfirmDialog'
import PrintTableModal from '@/components/ssmsComponents/PritableModal'

import type { FirstAidBox } from '@/services/firstAidService'
import { getBoxes, deleteBox } from '@/services/firstAidService'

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

type ActiveFilter = 'all' | 'active' | 'inactive'

const BoxesList = () => {
  const dictionary = useDictionary()
  const { settings } = useSettings()
  const router = useRouter()
  const params = useParams()
  const { lang: locale } = params

  const t = dictionary['first_aid']
  const tableRef = useRef<HTMLDivElement>(null)

  const [data, setData] = useState<FirstAidBox[]>([])
  const [globalFilter, setGlobalFilter] = useState('')
  const [rowSelection, setRowSelection] = useState({})
  const [activeFilter, setActiveFilter] = useState<ActiveFilter>('all')

  const loadBoxes = (filter: ActiveFilter = 'all') => {
    const isActive = filter === 'active' ? true : filter === 'inactive' ? false : undefined

    getBoxes(isActive)
      .then(setData)
      .catch(() => setData([]))
  }

  useEffect(() => {
    loadBoxes(activeFilter)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeFilter])

  const handleDelete = async (id: string) => {
    await deleteBox(id)
    loadBoxes(activeFilter)
  }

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
        cell: ({ row }) => <Typography>{row.original.locationName}</Typography>
      }),
      columnHelper.accessor('responsibleUserName', {
        header: t.boxes.responsible,
        cell: ({ row }) => <Typography>{row.original.responsibleUserName}</Typography>
      }),
      columnHelper.accessor('lastInspectionDate', {
        header: t.boxes.last_inspection,
        cell: ({ row }) => (
          <Typography>{new Date(row.original.lastInspectionDate).toLocaleDateString()}</Typography>
        )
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
      columnHelper.accessor('alerts', {
        header: t.boxes.alerts_count,
        cell: ({ row }) => {
          const activeAlerts = row.original.alerts?.filter(a => a.status === 'Active').length ?? 0

          return activeAlerts > 0 ? (
            <Chip label={activeAlerts} color='error' size='small' />
          ) : (
            <Typography>—</Typography>
          )
        }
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
              className='text-warning'
              size='small'
              onClick={() => router.push(`/${locale}/first-aid/boxes/${row.original.id}/edit`)}
            >
              <i className='ri-edit-box-line text-[20px]' />
            </IconButton>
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
          </div>
        )
      })
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [locale, t, activeFilter]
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
                      onChange={(_, v) => v !== null && setActiveFilter(v as ActiveFilter)}
                    >
                      <ToggleButton value='all'>{t.boxes.filter_all}</ToggleButton>
                      <ToggleButton value='active'>{t.boxes.active}</ToggleButton>
                      <ToggleButton value='inactive'>{t.boxes.inactive}</ToggleButton>
                    </ToggleButtonGroup>
                    <DebouncedInput
                      value={globalFilter ?? ''}
                      onChange={value => setGlobalFilter(String(value))}
                      placeholder={t.boxes.search_placeholder}
                      className='min-w-[200px]'
                    />
                    <div className='flex items-center gap-2'>
                      <Button
                        variant='contained'
                        color='primary'
                        className='min-w-[140px]'
                        onClick={() => router.push(`/${locale}/first-aid/boxes/create`)}
                      >
                        {t.boxes.actions.create}
                      </Button>
                      <OpenDialogOnElementClick
                        element={Button}
                        elementProps={{
                          variant: 'outlined',
                          color: 'secondary',
                          startIcon: <i className='ri-upload-2-line' />,
                          className: 'min-w-[140px]',
                          children: dictionary['shared'].Export
                        }}
                        dialog={PrintTableModal}
                        dialogProps={{ tableRef }}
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

export default BoxesList
