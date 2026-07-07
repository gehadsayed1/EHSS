'use client'

// React Imports
import { useState, useMemo, useEffect, useRef, useCallback } from 'react'

import { useParams, useRouter } from 'next/navigation'

// MUI Imports
import Typography from '@mui/material/Typography'

import TextField from '@mui/material/TextField'
import Card from '@mui/material/Card'
import CardHeader from '@mui/material/CardHeader'
import type { TextFieldProps } from '@mui/material/TextField'

// THird-party Imports
import classnames from 'classnames'
import { rankItem } from '@tanstack/match-sorter-utils'
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getFilteredRowModel,
  getSortedRowModel
} from '@tanstack/react-table'
import type { FilterFn } from '@tanstack/react-table'
import type { RankingInfo } from '@tanstack/match-sorter-utils'

// Type Imports
import type { ButtonProps } from '@mui/material'
import { Button, IconButton, TablePagination, Tooltip, Box } from '@mui/material'

import type { ThemeColor } from '@core/types'

// Style Imports
import tableStyles from '@core/styles/table.module.css'

import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'
import { useDictionary } from '@/contexts/DictionaryContext'
import type { SafetyRole } from '@/types/smss/companyDataModule/safetyStructureTypes'
import { useSafetyRoles } from '@/hooks/useSafetyRoles'
import { useAppPermission } from '@/hooks/usePermissions'
import AddSafetyRoleDialog from './AddSafetyRoleDialog'
import { GlobalConfirmationDialog } from '../GlobalConfirmationDialog'
import { safetyRolesService } from '@/services/(companyDataModule)/safetyStructureService'
import AssignEmployeeToRoleDialog from './AssignEmployeeToRoleDialog'
import { employeesService } from '@/services/(companyDataModule)/EmployeeService'
import type { Employee } from '@/types/smss/companyDataModule/employeeTypes'
import type { FilterField } from '../SearchFilterBar'
import AllSafetyStructureView from './AllSafetyStructureView'
import SearchFilterBar from '../SearchFilterBar'
import SafetyRoleView from './SafetyRoleView'

import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import ExportButton from '@/components/shared/ExportButton'
import { safetyRoleExportColumns } from '@/utils/exportColumns'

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

// Column Definitions

const columnHelper = createColumnHelper<SafetyRole>()

const SafetyStructureListTable = () => {
  const [EmployeesList, setEmployeesList] = useState<Employee[]>([])
  const [isStructureViewOpen, setIsStructureViewOpen] = useState(false)
  const params = useParams()
  const locale = (params?.lang as string) ?? 'en'
  const router = useRouter()

  const fetchEmployees = async () => {
    try {
      const data = await employeesService.getPagedEmployees({ PageSize: 1000 })

      if (data) {
        setEmployeesList(data.items)
        console.log(data)
      }
    } catch (error) {
      console.error('Error fetching employees', error)
    }
  }

  useEffect(() => {
    fetchEmployees()
  }, [])

  const {
    data,
    loading,
    meta,
    params: queryParams,
    updateParams,
    refetch
  } = useSafetyRoles({
    Page: 1,
    PageSize: 10,
    SortBy: '',
    SortOrder: 'desc'
  })

  const dictionary = useDictionary()
  const tableRef = useRef<HTMLDivElement>(null)

  const buttonProps = (children: string, color: ThemeColor, variant: ButtonProps['variant']): ButtonProps => ({
    children,
    color,
    variant
  })

  // States
  const columns = useMemo(
    () => [
      columnHelper.accessor('name', {
        header: dictionary['module_1'].safetyRoles.roleNameEn,
        cell: info => <Typography color='text.primary'>{info.getValue()}</Typography>
      }),
      columnHelper.accessor('nameAr', {
        header: dictionary['module_1'].safetyRoles.roleNameAr,
        cell: info => <Typography color='text.primary'>{info.getValue()}</Typography>
      }),
      columnHelper.accessor('employeesCount', {
        header: dictionary['module_1'].safetyRoles.employeesCount,
        cell: info => <Typography>{info.getValue()}</Typography>
      }),
      columnHelper.accessor('displayOrder', {
        header: dictionary['module_1'].safetyRoles.displayOrder,
        cell: info => <Typography>{info.getValue()}</Typography>
      }),
      columnHelper.accessor('isActive', {
        header: dictionary['module_1'].safetyRoles.status,
        cell: ({ row }) => {
          const isActive = row.original.isActive

          return (
            <div className='flex items-center gap-1'>
              <i className={`ri-checkbox-circle-fill ${isActive ? 'text-success' : 'text-textSecondary'}`} />
              <Typography>
                {isActive
                  ? dictionary['module_1'].safetyRoles.statusActive
                  : dictionary['module_1'].safetyRoles.statusInactive}
              </Typography>
            </div>
          )
        }
      }),
      columnHelper.display({
        id: 'actions',
        header: dictionary['module_1'].safetyRoles.actions,
        cell: ({ row }) => {
          const roleId = row.original.id
          const isActive = row.original.isActive

          return (
            <div className='flex items-center gap-1' onClick={e => e.stopPropagation()}>
              <PermissionGate permission={PERMISSIONS.SAFETY_ROLES.VIEW}>
                <Tooltip title={dictionary['module_1'].safetyRoles.tooltips.view || 'عرض'}>
                  <span>
                    <OpenDialogOnElementClick
                      element={IconButton}
                      elementProps={{
                        children: <i className='ri-eye-line text-textSecondary' />
                      }}
                      dialog={SafetyRoleView}
                      dialogProps={{ mode: 'view', roleId }}
                    />
                  </span>
                </Tooltip>
              </PermissionGate>
              {/* تعديل الدور */}
              <Tooltip title={dictionary['module_1'].safetyRoles.tooltips.edit}>
                <span>
                  <OpenDialogOnElementClick
                    element={IconButton}
                    elementProps={{
                      children: <i className='ri-edit-box-line text-textSecondary' />
                    }}
                    dialog={AddSafetyRoleDialog} //safetyrole form
                    dialogProps={{ mode: 'edit', roleId, refetch }}
                  />
                </span>
              </Tooltip>
              {/* تعيين موظف */}
              <PermissionGate permission={PERMISSIONS.SAFETY_ROLES.ASSIGN}>
                <Tooltip title={dictionary['module_1'].safetyRoles.tooltips.employeeAssign}>
                  <span>
                    <OpenDialogOnElementClick
                      element={IconButton}
                      elementProps={{
                        children: <i className='ri-user-add-line text-primary' />
                      }}
                      dialog={AssignEmployeeToRoleDialog}
                      dialogProps={{ roleId, refetch, EmployeesList }}
                    />
                  </span>
                </Tooltip>
              </PermissionGate>
              <Tooltip title={isActive ? dictionary['shared'].archive : dictionary['shared'].activate}>
                <span>
                  <OpenDialogOnElementClick
                    element={IconButton}
                    elementProps={{
                      children: <i className={`ri-inbox-archive-line ${!isActive ? `text-success` : `text-error`}`} />
                    }}
                    dialog={GlobalConfirmationDialog} //confirmatio ndialog
                    dialogProps={{
                      type: 'delete',
                      id: roleId,
                      title:
                        locale == 'ar'
                          ? isActive
                            ? 'أرشفة الدور'
                            : 'تفعيل الدور'
                          : isActive
                            ? 'Deactivate Role'
                            : 'Activate Role',
                      actionService: () => safetyRolesService.toggleRole(roleId!, !isActive),
                      refetch
                    }}
                  />
                </span>
              </Tooltip>
              {/* حذف الدور */}
              <PermissionGate permission={PERMISSIONS.SAFETY_ROLES.MANAGE}>
                <Tooltip title={dictionary.module_1.safetyRoles.deleteRole}>
                  <span>
                    <OpenDialogOnElementClick
                      element={IconButton}
                      elementProps={{
                        children: <i className={`ri-delete-bin-7-line text-error`} />
                      }}
                      dialog={GlobalConfirmationDialog} //confirmatio ndialog
                      dialogProps={{
                        type: 'delete',
                        id: roleId,
                        title: dictionary.module_1.safetyRoles.deleteRole,
                        actionService: () => safetyRolesService.deleteRole(roleId as number),
                        refetch
                      }}
                    />
                  </span>
                </Tooltip>
              </PermissionGate>
            </div>
          )
        },
        enableSorting: false
      })
    ],
    [dictionary, EmployeesList, locale, refetch]
  )

  const sorting = useMemo(() => {
    return queryParams.SortBy ? [{ id: queryParams.SortBy as any, desc: queryParams.SortOrder === 'desc' }] : []
  }, [queryParams.SortBy, queryParams.SortOrder])

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting
    },
    filterFns: { fuzzy: fuzzyFilter },

    onSortingChange: updater => {
      const newSorting = typeof updater === 'function' ? updater(table.getState().sorting) : updater

      if (!newSorting.length) return

      const newSortBy = String(newSorting[0].id)
      const newSortOrder = newSorting[0].desc ? 'desc' : 'asc'

      if (newSortBy === queryParams.SortBy && newSortOrder === queryParams.SortOrder) {
        return
      }

      updateParams({
        SortBy: newSortBy,
        SortOrder: newSortOrder
      })
    },
    manualPagination: true,
    manualSorting: true,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel()
  })

  const filterFields: FilterField[] = [
    {
      name: 'SearchTerm',
      label: dictionary['module_1'].safetyRoles.searchPlaceholder,
      type: 'text',
      size: { xs: 12, md: 4 }
    },
    {
      name: 'isActive',
      label: dictionary['module_1'].safetyRoles.status,
      type: 'select',
      options: [
        { value: '', label: dictionary['shared'].all },
        { value: 'true', label: dictionary['module_1'].safetyRoles.statusActive },
        { value: 'false', label: dictionary['module_1'].safetyRoles.statusInactive }
      ],
      size: { xs: 12, md: 2 }
    }
  ]

  return (
    <>
      <Card sx={{ boxShadow: 0, width: '100%' }}>
        {/* {hasPermission('Users.Create') && 'can create'} */}
        <CardHeader
          title={dictionary['module_1'].safetyRoles.Employees_List}
          className='flex flex-wrap gap-4'
          action={
            <div className='flex flex-wrap items-center gap-4'>
              {/* فلتر البحث بالاسم - Search Term */}
              {/* <DebouncedInput value={queryParams.SearchTerm ?? ''} onChange={handleSearch} /> */}

              {/* فلتر الحالة - Active Status */}
              {/* <FormControl size='small' className='min-w-[150px]'>
              <InputLabel>{dictionary['module_1'].safetyRoles.status}</InputLabel>
              <Select
                label={dictionary['module_1'].safetyRoles.status}
                value={queryParams.isActive ?? ''}
                onChange={e => {
                  const val = e.target.value

                  updateParams({
                    isActive: val === '' ? undefined : val === 'true',
                    Page: 1
                  })
                }}
              >
                <MenuItem value=''>{dictionary['shared'].all}</MenuItem>
                <MenuItem value='true'>{dictionary['module_1'].safetyRoles.statusActive}</MenuItem>
                <MenuItem value='false'>{dictionary['module_1'].safetyRoles.statusInactive}</MenuItem>
              </Select>
            </FormControl> */}

              <div className='flex items-center max-sm:flex-col gap-2 max-sm:is-full is-auto'>
                <PermissionGate permission={PERMISSIONS.SAFETY_ROLES.MANAGE}>
                  <OpenDialogOnElementClick
                    element={Button}
                    elementProps={{
                      ...buttonProps(dictionary['module_1'].safetyRoles.Add_New_Role, 'primary', 'contained'),
                      className: 'h-full min-w-[140px]'
                    }}
                    dialog={AddSafetyRoleDialog}
                    dialogProps={{ mode: 'add', refetch }}
                  />
                </PermissionGate>

                <PermissionGate permission={PERMISSIONS.SAFETY_ROLES.VIEW}>
                  <ExportButton
                    fetcher={async () => {
                      const res = await safetyRolesService.getRoles()
                      return res.data
                    }}
                    columns={safetyRoleExportColumns}
                    filename="safety-roles"
                    sheetName="Roles"
                    title="Safety Roles"
                    langValue={locale}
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
          <div className='overflow-x-auto' ref={tableRef}>
            <table className={tableStyles.table}>
              <thead>
                {table.getHeaderGroups().map(headerGroup => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map(header => (
                      <th key={header.id}>
                        {header.isPlaceholder ? null : (
                          <div
                            className={classnames({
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
                    <td colSpan={table.getVisibleFlatColumns().length} className='text-center py-10'>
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
                    <td colSpan={table.getVisibleFlatColumns().length} className='text-center py-10'>
                      {dictionary['shared'].No_data_available}
                    </td>
                  </tr>
                ) : (
                  table.getRowModel().rows.map(row => (
                    <tr
                      key={row.id}
                      style={{
                        borderBottom: '1px solid var(--mui-palette-divider)',
                        transition: 'background 0.15s',
                        cursor: 'pointer'
                      }}
                      className={classnames({ selected: row.getIsSelected() })}
                      onMouseEnter={e => (e.currentTarget.style.background = 'var(--mui-palette-action-hover)')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                      onClick={() => {
                        router.push(`${window.location.pathname}/${row.original.id}`)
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

      <AllSafetyStructureView open={isStructureViewOpen} onClose={() => setIsStructureViewOpen(false)} />
    </>
  )
}

export default SafetyStructureListTable
