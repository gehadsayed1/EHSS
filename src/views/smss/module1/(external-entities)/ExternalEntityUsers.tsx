'use client'

// React
import { useMemo, useCallback } from 'react'

import { useState, useEffect, useRef } from 'react'

import { useRouter, useParams } from 'next/navigation'

import classNames from 'classnames'

// MUI
import {
  Card,
  CardHeader,
  Typography,
  TextField,
  TablePagination,
  Button,
  Box,
  IconButton,
  Tooltip
} from '@mui/material'
import { ShieldCheck } from 'lucide-react'

// Table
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

import { rankItem } from '@tanstack/match-sorter-utils'

// Hooks & Services
import type { TextFieldProps } from '@mui/material/TextField'

import safetyPolicyService from '@/services/(companyDataModule)/safetyPolicyServices'
import { useDictionary } from '@/contexts/DictionaryContext'

// Styles
import tableStyles from '@core/styles/table.module.css'
import { useEmployeeAssignments } from '@/hooks/useEmployeeAssignments'
import { employeeSafetyService } from '@/services/(companyDataModule)/safetyStructureService'
import { useSettings } from '@/@core/hooks/useSettings'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'
import { GlobalConfirmationDialog } from '../GlobalConfirmationDialog'
import EmployeeRolesView from '../(safetyStructure)/EmployeeRolesView'
import PrintTableModal from '@/components/ssmsComponents/PritableModal'
import EETUsersRegisterDialog from './EETUsersRegisterDialog'
import { useGlobalSearch } from '@/hooks/companyDataModule/useGlobalSearch'
import { externalEntitiesService } from '@/services/(companyDataModule)/externalEntitiesService'
import type { FilterField } from '../SearchFilterBar'
import SearchFilterBar from '../SearchFilterBar'
import { ResetPasswordDialog } from './ResetPasswordDialog'
import type { PermissionLevel } from '@/types/smss/companyDataModule/externalEntitiesTypes'
import { buttonProps } from '../(contracts)/ContractsTableList'
import ExporTableModal from '@/components/ssmsComponents/ExportTableModal'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

declare module '@tanstack/table-core' {
  interface FilterFns {
    fuzzy: FilterFn<unknown>
  }
  interface FilterMeta {
    itemRank: RankingInfo
  }
}

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  // Rank the item
  const itemRank = rankItem(row.getValue(columnId), value)

  // Store the itemRank info
  addMeta({
    itemRank
  })

  // Return if the item should be filtered in/out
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
  const hasMounted = useRef(false)

  useEffect(() => setValue(initialValue), [initialValue])

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true

      return
    }

    const timeout = setTimeout(() => onChange(value), debounce)

    return () => clearTimeout(timeout)
  }, [value])

  return <TextField {...props} value={value} onChange={e => setValue(e.target.value)} size='small' />
}

// Table Helper
const columnHelper = createColumnHelper<any>()

const permissionStyles: Record<PermissionLevel, string> = {
  view: 'bg-blue-100 text-blue-700',
  comment: 'bg-purple-100 text-purple-700',
  reply: 'bg-indigo-100 text-indigo-700',
  sign: 'bg-green-100 text-green-700',
  send: 'bg-orange-100 text-orange-700'
}

const ExternalEntityUsers = ({ id }: { id: string }) => {
  const router = useRouter()
  const dictionary = useDictionary()
  const tableRef = useRef<HTMLDivElement>(null)

  const params = useParams()
  const { lang: locale } = params
  const t = dictionary['module_1'].entities
  const tUsers = dictionary['module_1'].entities.entityUsers
  const { settings } = useSettings()
  const [Entity, setEntity] = useState<any>()

  const {
    data,
    loading,
    meta,
    params: queryParams,
    updateParams,
    refetch
  } = useGlobalSearch<any, any>(externalEntitiesService.getPagedExternalEntitiesUsers, {
    Page: 1,
    PageSize: 10,
    SortBy: '',
    SortOrder: 'desc'
  })

  const columns = useMemo(
    () => [
      columnHelper.accessor('fullName', {
        header: tUsers.table.fullName,
        cell: info => <Typography>{info.getValue()}</Typography>
      }),

      columnHelper.accessor('email', {
        header: tUsers.table.email,
        cell: info => <Typography>{info.getValue()}</Typography>
      }),

      columnHelper.accessor('position', {
        header: tUsers.table.position,
        cell: info => <Typography>{tUsers.positions[info.getValue() as keyof typeof tUsers.positions]}</Typography>
      }),

      columnHelper.accessor('permissionLevel', {
        header: tUsers.table.permissionLevel,
        cell: info => {
          const value = info.getValue() as PermissionLevel

          return (
            <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${permissionStyles[value]}`}>
              {tUsers.permissionLevels[value]}
            </span>
          )
        }
      }),

      columnHelper.accessor('isPrimary', {
        header: tUsers.table.statusUser,
        cell: ({ row }) => (
          <Typography>{row.original.isPrimary ? tUsers.statusRole.primary : tUsers.statusRole.secondary}</Typography>
        )
      }),
      columnHelper.accessor('isActive', {
        header: tUsers.table.status,
        cell: ({ row }) => (
          <span
            className={`px-2 py-1 text-xs rounded-full ${
              row.original.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
            }`}
          >
            {row.original.isActive
              ? dictionary['module_1'].entities.status.active
              : dictionary['module_1'].entities.status.inactive}
          </span>
        )
      }),

      columnHelper.display({
        id: 'actions',
        header: tUsers.table.actions,
        cell: ({ row }) => (
          <div className='flex gap-2' onClick={e => e.stopPropagation()}>
            {/* Edit */}
            <PermissionGate permission={PERMISSIONS.EXTERNAL.SEND}>
              <Tooltip title={tUsers.tooltips.edit}>
                <span>
                  <OpenDialogOnElementClick
                    element={IconButton}
                    elementProps={{
                      children: <i className='ri-pencil-line' />
                    }}
                    dialog={EETUsersRegisterDialog}
                    dialogProps={{
                      id: row.original.id,
                      externalEntityUserdata: row.original,
                      title: tUsers.tooltips.edit,
                      refetch
                    }}
                  />
                </span>
              </Tooltip>
            </PermissionGate>
            <PermissionGate permission={PERMISSIONS.EXTERNAL.SEND}>
              <Tooltip title={tUsers.resetPassword.title}>
                <span>
                  <OpenDialogOnElementClick
                    element={IconButton}
                    elementProps={{ children: <i className='ri-lock-line text-warning' /> }}
                    dialog={ResetPasswordDialog}
                    dialogProps={{
                      userId: row.original.userId,
                      title: tUsers.resetPassword.title,

                      actionService: (payload: any) => externalEntitiesService.resetExternalEntityUserPassword(payload),
                      refetch
                    }}
                  />
                </span>
              </Tooltip>
            </PermissionGate>
            {/* Toggle status */}
            <Tooltip title={tUsers.tooltips.toggleStatus}>
              <span>
                <OpenDialogOnElementClick
                  element={IconButton}
                  elementProps={{
                    children: <i className={row.original.isActive ? 'ri-toggle-fill text-success' : 'ri-toggle-line'} />
                  }}
                  dialog={GlobalConfirmationDialog}
                  dialogProps={{
                    type: 'patch',
                    id: row.original.userId,
                    title: tUsers.tooltips.toggleStatus,
                    actionService: () =>
                      externalEntitiesService.toggleExternalEntityUserStatus(
                        row.original.userId,
                        !row.original.isActive
                      ),
                    refetch
                  }}
                />
              </span>
            </Tooltip>
            {/* Delete */}
            {/* <Tooltip
              title={
                row.original.isPrimary
                  ? locale == 'ar'
                    ? ' يجب تغيير حالة المستخدم'
                    : 'Must Change User Primary'
                  : tUsers.tooltips.delete
              }
            >
              <span>
                <OpenDialogOnElementClick
                  element={IconButton}
                  elementProps={{
                    children: <i className='ri-delete-bin-line text-error' />,
                    disabled: row.original.isPrimary
                  }}
                  dialog={GlobalConfirmationDialog}
                  dialogProps={{
                    type: 'delete',
                    id: row.original.id,
                    title: tUsers.tooltips.delete,
                    actionService: () => externalEntitiesService.deleteExternalEntityUser(row.original.id),
                    refetch
                  }}
                />
              </span>
            </Tooltip> */}
          </div>
        )
      })
    ],
    [t]
  )

  const table = useReactTable({
    data,
    columns,
    manualPagination: true,

    filterFns: {
      fuzzy: fuzzyFilter
    },

    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel()
  })

  const handleSearch = useCallback(
    (value: string | number) => {
      updateParams({ SearchTerm: String(value), Page: 1 })
    },
    [updateParams]
  )

  let fetchExternalEntity = async (id: string) => {
    let data = await externalEntitiesService.getExternalEntity(id)

    if (data) {
      setEntity(data)
    }
  }

  useEffect(() => {
    fetchExternalEntity(id)
  }, [id])

  const filterFields: FilterField[] = [
    {
      name: 'SearchTerm',
      label: tUsers.searchparams.searchUsers,
      type: 'text',
      size: { xs: 12, md: 4 }
    },
    {
      name: 'permissionLevel',
      label: tUsers.searchparams.permissionLevel,
      type: 'select',
      options: [
        { value: '', label: dictionary['shared'].all },
        ...Object.entries(tUsers.permissionLevels).map(([key, label]) => ({
          value: key,
          label
        }))
      ],
      size: { xs: 12, md: 4 }
    },
    {
      name: 'isActive',
      label: tUsers.searchparams.status,
      type: 'select',
      options: [
        { value: '', label: dictionary['shared'].all },
        { value: true, label: dictionary['module_1'].entities.status.active },
        { value: false, label: dictionary['module_1'].entities.status.inactive }
      ],
      size: { xs: 12, md: 4 }
    }
  ]

  return (
    <>
      <div className='flex bs-full justify-center'>
        <div
          className={classNames(
            'flex bs-full items-start justify-center flex-1 relative [background:var(--c1-bg-linear)]',
            {
              'border-ie': settings.skin === 'bordered'
            }
          )}
        >
          <div className='flex flex-1 flex-col'>
            <div className='grid grid-cols-1 gap-5 p-6 pt-4 m-auto flex-1 w-full '>
              <Card sx={{ boxShadow: 0 }}>
                <CardHeader
                  title={
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                      {/* 🔝 Top Row */}
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                        {/* 🔙 Back */}
                        <IconButton
                          onClick={() => router.back()}
                          sx={{
                            bgcolor: 'action.hover',
                            border: '1px solid',
                            borderColor: 'divider'
                          }}
                        >
                          <i className='ri-arrow-left-line' />
                        </IconButton>

                        {/* 🏷 Title */}
                        <Typography variant='h5' fontWeight={700}>
                          {tUsers.title + ' ' + (locale == 'ar' && Entity ? Entity?.nameAr : Entity?.name)}
                        </Typography>
                      </Box>
                    </Box>
                  }
                  action={
                    <div className='flex items-center gap-2'>
                      <div className='flex items-center max-sm:flex-col gap-4 is-auto'>
                        <PermissionGate permission={PERMISSIONS.EXTERNAL.SEND}>
                          <OpenDialogOnElementClick
                            element={Button}
                            elementProps={{
                              children: tUsers.addUser.title,
                              color: 'primary',
                              variant: 'contained',
                              className: 'h-full min-w-[140px]'
                            }}
                            dialog={EETUsersRegisterDialog}
                            dialogProps={{ externalEntityId: id, refetch: refetch }}
                          />
                        </PermissionGate>
                        <PermissionGate permission={PERMISSIONS.EXTERNAL.VIEW_ONLY}>
                          <OpenDialogOnElementClick
                            element={Button}
                            elementProps={{
                              ...buttonProps(dictionary['shared'].Export, 'secondary', 'outlined'),
                              startIcon: <i className='ri-upload-2-line' />,
                              className: 'h-full min-w-[140px]'
                            }}
                            dialog={ExporTableModal}
                            dialogProps={{
                              data: null,
                              dataFn: () => externalEntitiesService.getPagedExternalEntitiesUsers({ PageSize: 1000 }),
                              columns: useMemo(() => {
                                return columns.filter(col => col.id !== 'actions')
                              }, [columns]),
                              title: locale == 'ar' ? 'تقرير مستخدمي الجهة الخارجية' : 'External Entity Users Report',
                              isRtl: locale == 'ar' ? true : false
                            }}
                          />
                        </PermissionGate>
                      </div>
                    </div>
                  }
                />
                <SearchFilterBar params={queryParams} onChange={updateParams} fields={filterFields} />

                <Box
                  sx={{
                    borderRadius: 0.2,
                    border: '1px solid',
                    borderColor: 'divider',

                    overflow: 'hidden'
                  }}
                >
                  <div
                    className='overflow-x-auto'
                    style={{
                      border: '1px solid var(--mui-palette-divider)',
                      borderRadius: 6,
                      overflow: 'hidden'
                    }}
                  >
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

                      <tbody>
                        {loading ? (
                          <tr>
                            <td colSpan={columns.length} style={{ padding: '48px 16px', textAlign: 'center' }}>
                              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                                <Box
                                  sx={{
                                    width: 40,
                                    height: 40,
                                    borderRadius: '50%',
                                    border: '3px solid',
                                    borderColor: 'primary.main',
                                    borderTopColor: 'transparent',
                                    animation: 'spin 0.8s linear infinite',
                                    '@keyframes spin': { to: { transform: 'rotate(360deg)' } }
                                  }}
                                />
                                <Typography variant='body2' color='text.secondary'>
                                  {dictionary['shared'].Loading}
                                </Typography>
                              </Box>
                            </td>
                          </tr>
                        ) : data.length === 0 ? (
                          <tr>
                            <td colSpan={columns.length} style={{ padding: '56px 16px', textAlign: 'center' }}>
                              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5 }}>
                                <i
                                  className='ri-file-search-line'
                                  style={{ fontSize: 40, color: 'var(--mui-palette-text-disabled)' }}
                                />
                                <Typography variant='body1' color='text.secondary' fontWeight={500}>
                                  {dictionary['shared'].No_data_available}
                                </Typography>
                              </Box>
                            </td>
                          </tr>
                        ) : (
                          table.getRowModel().rows.map(row => (
                            <tr
                              key={row.id}
                              style={{
                                borderBottom: '1px solid var(--mui-palette-divider)',
                                transition: 'background 0.15s'
                              }}
                              onMouseEnter={e => (e.currentTarget.style.background = 'var(--mui-palette-action-hover)')}
                              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                            >
                              {row.getVisibleCells().map(cell => (
                                <td
                                  key={cell.id}
                                  onClick={e => {
                                    if (cell.column.id === 'actions') {
                                      e.stopPropagation()
                                    }
                                  }}
                                >
                                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                </td>
                              ))}
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  <TablePagination
                    component='div'
                    count={meta.totalCount}
                    page={meta.page - 1}
                    rowsPerPage={meta.pageSize}
                    onPageChange={(_, page) => updateParams({ Page: page + 1 })}
                    onRowsPerPageChange={e => updateParams({ PageSize: Number(e.target.value), Page: 1 })}
                    labelDisplayedRows={({ from, to, count }) => `${from}-${to} ${dictionary['shared'].of} ${count}`}
                    labelRowsPerPage={dictionary['shared'].Rows_Per_Page}
                  />
                </Box>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default ExternalEntityUsers
