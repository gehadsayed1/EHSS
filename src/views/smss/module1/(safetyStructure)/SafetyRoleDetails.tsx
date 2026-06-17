'use client'

// React
import { useMemo, useCallback } from 'react'

import { useState, useEffect, useRef } from 'react'

import { useRouter, useParams } from 'next/navigation'

import classNames from 'classnames'

// MUI
import type { ButtonProps } from '@mui/material'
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
import EmployeeRolesView from './EmployeeRolesView'
import type { FilterField } from '../SearchFilterBar'
import SearchFilterBar from '../SearchFilterBar'
import type { AssignedEmployee } from '@/types/smss/companyDataModule/safetyStructureTypes'
import type { ThemeColor } from '@/@core/types'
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
const columnHelper = createColumnHelper<AssignedEmployee>()

const SafetyRoleDetails = ({ id }: { id: string }) => {
  const router = useRouter()
  const params = useParams()
  const { lang: locale } = params
  const dictionary = useDictionary()
  const shared = dictionary.shared
  const t = dictionary.module_1.safetyStructure
  const { settings } = useSettings()

  const roleId = id

  const {
    data,
    loading,
    meta,
    params: queryParams,
    updateParams,
    refetch
  } = useEmployeeAssignments({
    roleId: Number(roleId),
    Page: 1,
    PageSize: 10
  })

  // 🔥 Actions
  const handleEnd = async (assignmentId: number) => {
    await employeeSafetyService.endAssignment(assignmentId)
    refetch()
  }

  const handleViewRoles = async (employeeId: string) => {
    const res = await employeeSafetyService.getEmployeeRoles(employeeId)

    console.log(res.data)
  }

  const buttonProps = (children: string, color: ThemeColor, variant: ButtonProps['variant']): ButtonProps => ({
    children,
    color,
    variant
  })

  const columns = useMemo(
    () => [
      columnHelper.accessor('employeeName', {
        header: dictionary['module_1'].safetyRoles.Employees_List_Details.employee,
        cell: info => <Typography>{info.getValue()}</Typography>
      }),
      columnHelper.accessor('safetyRoleName', {
        header: dictionary['module_1'].safetyRoles.Employees_List_Details.department,
        cell: ({ row }) => (
          <Typography>{locale == 'ar' ? row.original.safetyRoleNameAr : row.original.safetyRoleName}</Typography>
        )
      }),
      columnHelper.accessor('isPrimary', {
        header: dictionary['module_1'].safetyRoles.Employees_List_Details.primary,
        cell: ({ row }) => (
          <Typography>
            {row.original.isPrimary
              ? dictionary['module_1'].safetyRoles.Employees_List_Details.primary
              : dictionary['module_1'].safetyRoles.Employees_List_Details.notPrimary}
          </Typography>
        )
      }),
      columnHelper.display({
        id: 'actions',
        header: dictionary['module_1'].safetyRoles.Employees_List_Details.actions,
        cell: ({ row }) => {
          const isAssignmentEnded = !!row.original.endedAt

          return (
            <div className='flex gap-2' onClick={e => e.stopPropagation()}>
              <Tooltip title={dictionary['module_1'].safetyRoles.Employees_List_Details.tooltips.viewRoles}>
                <span>
                  <OpenDialogOnElementClick
                    element={IconButton}
                    elementProps={{
                      children: <i className={`ri-eye-line`} />
                    }}
                    dialog={EmployeeRolesView}
                    dialogProps={{
                      type: 'delete',
                      id: roleId,
                      title: dictionary['module_1'].safetyRoles.Employees_List_Details.tooltips.viewRoles,
                      employeeId: row.original.employeeId
                    }}
                  />
                </span>
              </Tooltip>

              <Tooltip
                title={
                  isAssignmentEnded
                    ? ''
                    : dictionary['module_1'].safetyRoles.Employees_List_Details.tooltips.endAssignment
                }
              >
                <span>
                  <OpenDialogOnElementClick
                    element={IconButton}
                    elementProps={{
                      children: (
                        <i
                          className={`ri-close-circle-line ${isAssignmentEnded ? 'text-textDisabled' : 'text-error'}`}
                        />
                      ),
                      disabled: isAssignmentEnded
                    }}
                    dialog={GlobalConfirmationDialog}
                    dialogProps={{
                      type: 'delete',
                      id: roleId,
                      title: dictionary['module_1'].safetyRoles.Employees_List_Details.tooltips.endAssignment,
                      actionService: () => employeeSafetyService.endAssignment(row.original.id!),
                      refetch
                    }}
                  />
                </span>
              </Tooltip>
            </div>
          )
        }
      })
    ],
    [dictionary]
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

  const filterFields: FilterField[] = [
    {
      name: 'SearchTerm',
      label: t.searchParams.searchTerm,
      type: 'text',
      size: { xs: 12, md: 4 }
    },

    {
      name: 'isActive',
      label: t.searchParams.status,
      type: 'select',
      options: [
        { value: '', label: dictionary['shared'].all },
        { value: 'true', label: t.searchParams.active },
        { value: 'false', label: t.searchParams.inactive }
      ],
      size: { xs: 12, md: 4 }
    }
  ]

  const printableColumns = useMemo(() => {
    return columns.filter(col => col.id !== 'actions')
  }, [columns])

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
            <div className='grid grid-cols-1 gap-5 p-6 pt-0 m-auto flex-1 w-full '>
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
                          {dictionary['module_1'].safetyRoles.Employees_List}
                        </Typography>
                      </Box>
                    </Box>
                  }
                  action={
                    <div className='flex flex-wrap items-center gap-4'>
                      <PermissionGate permission={PERMISSIONS.SAFETY_ROLES.VIEW}>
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
                            dataFn: () => employeeSafetyService.getEmployeesAssignmentPaged({ PageSize: 1000 }),
                            columns: useMemo(() => {
                              return columns.filter(col => col.id !== 'actions')
                            }, [columns]),
                            title: locale == 'ar' ? 'تقرير أدوار السلامة' : 'Safety Roles Report',
                            isRtl: locale == 'ar' ? true : false
                          }}
                        />
                      </PermissionGate>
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
                            <td colSpan={columns.length} className='text-center py-10'>
                              {dictionary['shared'].No_data_available}
                            </td>
                          </tr>
                        ) : (
                          table.getRowModel().rows.map(row => {
                            const isRowEnded = !!row.original?.endedAt

                            return (
                              <tr
                                key={row.id}
                                style={{
                                  borderBottom: '1px solid var(--mui-palette-divider)',
                                  transition: 'background 0.15s',

                                  background: isRowEnded ? 'var(--mui-palette-action-selected)' : 'transparent',
                                  opacity: isRowEnded ? 0.85 : 1
                                }}
                                onMouseEnter={e => {
                                  e.currentTarget.style.background = isRowEnded
                                    ? 'rgba(0, 0, 0, 0.04)'
                                    : 'var(--mui-palette-action-hover)'
                                }}
                                onMouseLeave={e => {
                                  e.currentTarget.style.background = isRowEnded
                                    ? 'var(--mui-palette-action-selected)'
                                    : 'transparent'
                                }}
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
                            )
                          })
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

export default SafetyRoleDetails
