'use client'

// React Imports
import { useState, useMemo, useEffect, useRef } from 'react'

import Link from 'next/link'
import { useParams } from 'next/navigation'

import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'

// MUI Imports
import Typography from '@mui/material/Typography'
import LinearProgress from '@mui/material/LinearProgress'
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
  getPaginationRowModel,
  getSortedRowModel
} from '@tanstack/react-table'
import type { FilterFn } from '@tanstack/react-table'
import type { RankingInfo } from '@tanstack/match-sorter-utils'

// Type Imports
import type { ButtonProps } from '@mui/material'
import { Box, Button, IconButton, TablePagination, Tooltip } from '@mui/material'

import type { ThemeColor } from '@core/types'

// Component Imports
import CustomAvatar from '@core/components/mui/Avatar'

// Style Imports
import tableStyles from '@core/styles/table.module.css'
import SafetyPolicyFormTabs from './SafetyPolicyFormTabs'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'
import { useDictionary } from '@/contexts/DictionaryContext'
import PrintTableModal from '@/components/ssmsComponents/PritableModal'
import type { SafetyPolicy } from '@/types/smss/companyDataModule/safetyPolicyTypes'
import { useSafetyPolicy } from '@/hooks/useSafetyPolicy'
import safetyPolicyService from '@/services/(companyDataModule)/safetyPolicyServices'
import { ConfirmationDialog } from './ConfirmationDialog'
import { SafetyApprovalsDialog } from './SafetyApprovalsDialog'
import { SafetyDistributeDialog } from './SafetyDistributeDialog'
import OptionMenu from '@/@core/components/option-menu'
import type { FilterField } from '../SearchFilterBar'
import SearchFilterBar from '../SearchFilterBar'
import type { DepartmentType } from '@/types/smss/module1Types'
import { getDepartments } from '@/services/departmentService'
import { getRoles } from '@/services/rolesService'
import { employeesService } from '@/services/(companyDataModule)/EmployeeService'
import { getExternalEntities } from '@/services/externalEntitesServices'
import type { Employee } from '@/types/smss/companyDataModule/employeeTypes'
import type { ExternalEntitiesType } from '@/types/smss/companyDataModule/externalEntitiesTypes'
import ExporTableModal from '@/components/ssmsComponents/ExportTableModal'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import ExportButton from '@/components/shared/ExportButton'
import { safetyPolicyExportColumns } from '@/utils/exportColumns'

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
  // States
  const [value, setValue] = useState(initialValue)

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
      onChange(value)
    }, debounce)

    return () => clearTimeout(timeout)
  }, [value])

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

// Column Definitions
//const columnHelper = createColumnHelper<ProjectListDataType>()
const columnHelper = createColumnHelper<SafetyPolicy>()

const SafetyPolicyListTable = () => {
  const dictionary = useDictionary()
  const tableRef = useRef<HTMLDivElement>(null)
  const params = useParams()

  const [Options, setOptions] = useState<{
    departments: DepartmentType[]
    roles: any
    employees: Employee[]
    employeesWithUser: any
    entities: ExternalEntitiesType[]
  }>()

  const locale = (params?.lang as string) ?? 'en'

  const buttonProps = (children: string, color: ThemeColor, variant: ButtonProps['variant']): ButtonProps => ({
    children,
    color,
    variant
  })

  // States
  const [rowSelection, setRowSelection] = useState({})
  // eslint-disable-next-line @typescript-eslint/no-unused-vars

  useEffect(() => {
    const fetchDeps = async () => {
      try {
        const [dep, roles, emps, empsWithUser, ents] = await Promise.all([
          getDepartments(),
          getRoles(),
          employeesService.getPagedEmployees({ PageSize: 1000 }),
          employeesService.getEmployeesWithUser(),
          getExternalEntities()
        ])

        setOptions({
          departments: dep || [],
          roles: roles || [],
          employees: emps.items || [],
          employeesWithUser: empsWithUser || [],
          entities: ents || []
        })
      } catch (error) {}
    }

    fetchDeps()
  }, [])

  // استخدام الـ Custom Hook
  const {
    data,
    loading,
    meta,
    params: queryParams,
    updateParams,
    refetch
  } = useSafetyPolicy({
    Page: 1,
    PageSize: 10,
    SortBy: '',
    SortOrder: 'desc'
  })

  const handleDownloadPdf = async (id: string) => {
    try {
      const response = await safetyPolicyService.getPolicyPdf(id)
      const blob = new Blob([response.data], { type: 'application/pdf' })
      const url = window.URL.createObjectURL(blob)

      const link = document.createElement('a')

      link.href = url
      link.setAttribute('download', `policy-${id}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      console.log(response, link)
    } catch (error) {
      console.error('PDF Download failed', error)
    }
  }

  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [selectedPolicyId, setSelectedPolicyId] = useState<string | null>(null)

  const handleOpenDialog = (id: string, setter: (val: boolean) => void) => {
    setSelectedPolicyId(id)
    setter(true)
  }

  const columns = useMemo(
    () => [
      columnHelper.accessor('policyNumber', {
        header: dictionary['module_1'].safetyPolicy.policyNumber,
        cell: info => <Typography color='text.primary'>{info.getValue()}</Typography>
      }),
      columnHelper.accessor('version', {
        header: dictionary['module_1'].safetyPolicy.version,
        cell: info => <Typography>{info.getValue()}</Typography>
      }),
      columnHelper.accessor('effectiveDate', {
        header: dictionary['module_1'].safetyPolicy.effectiveDate,
        cell: info => (
          <Typography>{new Date(info.getValue()!).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US')}</Typography>
        )
      }),
      columnHelper.accessor('reviewDate', {
        header: dictionary['module_1'].safetyPolicy.nextReviewDate,
        cell: info => (
          <Typography>{new Date(info.getValue()!).toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US')}</Typography>
        )
      }),
      columnHelper.accessor('ownerDepartmentName', {
        header: dictionary['module_1'].safetyPolicy.policyOwner,
        cell: info => <Typography>{info.getValue()}</Typography>
      }),

      // هنا افترضت وجود حقل status في الـ API
      columnHelper.accessor('status' as any, {
        header: dictionary['module_1'].safetyPolicy.policyStatus,
        cell: ({ row }) => (
          <div className='flex items-center gap-1'>
            {row.original.status.toLowerCase() == 'active' ? (
              <>
                <i className='ri-checkbox-circle-fill text-success' />
                <Typography>{dictionary['module_1'].safetyPolicy.statusActive} </Typography>
              </>
            ) : (
              <>
                <i className='ri-checkbox-circle-fill text-error' />
                <Typography>{dictionary['module_1'].safetyPolicy.statusDraft} </Typography>
              </>
            )}
          </div>
        )
      }),
      columnHelper.display({
        id: 'actions',
        header: dictionary['module_1'].safetyPolicy.actions,
        cell: ({ row }) => {
          const policyId = row.original.id
          const isActive = row.original.status.toLowerCase() === 'active'

          return (
            <>
              <div className='flex items-center gap-1'>
                {/* 1. Edit  */}
                <Tooltip
                  title={dictionary['module_1'].safetyPolicy.tooltips.edit}
                  slotProps={{
                    popper: {
                      sx: {
                        zIndex: 1000,

                        pointerEvents: 'none'
                      }
                    }
                  }}
                >
                  <span>
                    <OpenDialogOnElementClick
                      element={IconButton}
                      elementProps={{
                        className: 'text-primary',
                        children: <i className='ri-edit-box-line text-[22px] text-textSecondary' />
                      }}
                      dialog={SafetyPolicyFormTabs}
                      dialogProps={{
                        mode: 'edit',
                        data: row.original,
                        policyId: policyId,
                        refetch: refetch,
                        depsOptions: Options?.departments,
                        rolesOptions: Options?.roles
                      }}
                    />
                  </span>
                </Tooltip>

                {/* 2. View  */}
                <PermissionGate permission={PERMISSIONS.SAFETY_POLICY.VIEW}>
                  <Tooltip
                    title={dictionary['module_1'].safetyPolicy.tooltips.view}
                    slotProps={{
                      popper: {
                        sx: {
                          zIndex: 1000,

                          pointerEvents: 'none'
                        }
                      }
                    }}
                  >
                    <span>
                      <Link
                        href={`/${locale}/master-data-compliance-management/safety-policy/${policyId}`}
                        prefetch={false}
                        className='inline-flex'
                      >
                        <IconButton className='text-primary'>
                          <i className='ri-eye-line text-textPrimary' />
                        </IconButton>
                      </Link>
                    </span>
                  </Tooltip>
                </PermissionGate>

                {/* 3. Toggle Activation  */}
                <Tooltip
                  title={
                    isActive
                      ? dictionary['module_1'].safetyPolicy.tooltips.archive
                      : dictionary['module_1'].safetyPolicy.tooltips.activate
                  }
                  slotProps={{
                    popper: {
                      sx: {
                        zIndex: 1000,

                        pointerEvents: 'none'
                      }
                    }
                  }}
                >
                  <span>
                    <OpenDialogOnElementClick
                      element={IconButton}
                      elementProps={{
                        children: (
                          <i
                            className={`ri-checkbox-circle-line ${isActive ? 'text-success' : 'text-textSecondary'}`}
                          />
                        )
                      }}
                      dialog={ConfirmationDialog}
                      dialogProps={{
                        type: 'patch',
                        action: isActive ? 'archive' : 'activate',
                        id: policyId,
                        title: isActive
                          ? dictionary['module_1'].safetyPolicy.tooltips.archive
                          : dictionary['module_1'].safetyPolicy.tooltips.activate,
                        refetch
                      }}
                    />
                  </span>
                </Tooltip>

                {/* 3. Distribution - توزيع السياسة */}
                <Tooltip
                  title={dictionary['module_1'].safetyPolicy.safetyDistribution}
                  slotProps={{
                    popper: {
                      sx: {
                        zIndex: 1000,

                        pointerEvents: 'none'
                      }
                    }
                  }}
                >
                  <span>
                    <OpenDialogOnElementClick
                      element={IconButton}
                      elementProps={{
                        children: <i className='ri-share-forward-line text-textSecondary' />
                      }}
                      dialog={SafetyDistributeDialog}
                      dialogProps={{
                        policyId,
                        deps: Options?.departments,
                        employees: Options?.employeesWithUser,
                        entities: Options?.entities
                      }}
                    />
                  </span>
                </Tooltip>

                {/* 4. Approval - إضافة اعتماد */}
                <Tooltip
                  title={dictionary['module_1'].safetyPolicy.safetyAddApproval}
                  slotProps={{
                    popper: {
                      sx: {
                        zIndex: 1000,

                        pointerEvents: 'none'
                      }
                    }
                  }}
                >
                  <span>
                    <OpenDialogOnElementClick
                      element={IconButton}
                      elementProps={{
                        children: <i className='ri-check-double-line text-textSecondary' />
                      }}
                      dialog={SafetyApprovalsDialog}
                      dialogProps={{ policyId, refetch, Roles: Options?.roles }}
                    />
                  </span>
                </Tooltip>

                <OptionMenu
                  iconClassName='text-textSecondary'
                  options={[
                    {
                      text: dictionary['module_1'].safetyPolicy.tooltips.downloadPdf,
                      icon: <i className='ri-file-pdf-line' />,
                      menuItemProps: {
                        onClick: () =>
                          row.original.pdfUrl &&
                          window.open(`${process.env.NEXT_PUBLIC_DATABASE_URL}` + row.original.pdfUrl, '_blank'),

                        //onClick: () => handleDownloadPdf(policyId as string),
                        disabled: !row.original.pdfUrl,
                        className: row.original.pdfUrl ? '' : 'opacity-50 cursor-not-allowed'
                      }
                    }

                    /* { divider: true },
                    {
                      text: dictionary['module_1'].safetyPolicy.tooltips.delete,
                      icon: <i className='ri-delete-bin-7-line' />,
                      menuItemProps: {
                        onClick: () => handleOpenDialog(policyId as string, setIsDeleteOpen),
                        className: 'text-error'
                      }
                    } */
                  ]}
                />
              </div>
            </>
          )
        },
        enableSorting: false
      })
    ],
    [dictionary, Options]
  )

  const pagination = useMemo(
    () => ({
      pageIndex: (queryParams.Page ?? 1) - 1,
      pageSize: queryParams.PageSize ?? 10
    }),
    [queryParams.Page, queryParams.PageSize]
  )

  const sorting = useMemo(() => {
    return queryParams.SortBy ? [{ id: queryParams.SortBy, desc: queryParams.SortOrder === 'desc' }] : []
  }, [queryParams.SortBy, queryParams.SortOrder])

  const table = useReactTable({
    data,
    columns,
    filterFns: { fuzzy: fuzzyFilter },
    state: {
      sorting
    },

    onSortingChange: updater => {
      const newSorting = typeof updater === 'function' ? updater(table.getState().sorting) : updater

      if (newSorting.length > 0) {
        const newSortBy = newSorting[0].id
        const newSortOrder = newSorting[0].desc ? 'desc' : 'asc'

        if (newSortBy === queryParams.SortBy && newSortOrder === queryParams.SortOrder) {
          return
        }

        updateParams({
          SortBy: newSortBy,
          SortOrder: newSortOrder
        })
      }
    },

    manualPagination: true,
    manualSorting: true,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel()
  })

  //EXPORT PDF
  const handleExportPDF = async () => {
    if (!tableRef.current) return

    const canvas = await html2canvas(tableRef.current, {
      scale: 2
    })

    const imgData = canvas.toDataURL('image/png')

    const pdf = new jsPDF('p', 'mm', 'a4')

    const pageWidth = 210
    const pageHeight = 297

    const imgWidth = pageWidth
    const imgHeight = (canvas.height * imgWidth) / canvas.width

    let heightLeft = imgHeight
    let position = 0

    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
    heightLeft -= pageHeight

    //TOO LONNG TABLE
    while (heightLeft > 0) {
      position = heightLeft - imgHeight
      pdf.addPage()
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
      heightLeft -= pageHeight
    }

    pdf.save('table.pdf')
  }

  const filterFields: FilterField[] = [
    {
      name: 'SearchTerm',
      label: dictionary['module_1'].safetyPolicy.Search_Policies,
      type: 'text',
      size: { xs: 12, md: 4 }
    },
    {
      name: 'status',
      label: dictionary['module_1'].safetyPolicy.status,
      type: 'select',
      options: [
        { value: '', label: dictionary['shared'].all },
        { value: 'Active', label: dictionary['module_1'].safetyPolicy.statusActive },
        { value: 'Draft', label: dictionary['module_1'].safetyPolicy.statusDraft }
      ],
      size: { xs: 12, md: 2 }
    },
    {
      name: 'ownerDepartmentId',
      label: dictionary['module_1'].safetyPolicy.safetyPolicyView.department,
      type: 'select',
      options: [
        { value: '', label: dictionary['shared'].all },
        ...Object.entries(dictionary['module_1'].entities.types).map(([key, label]) => ({
          value: key,
          label: label as string
        }))
      ],
      size: { xs: 12, md: 2 }
    }
  ]

  const printableColumns = useMemo(() => {
    return columns.filter(col => col.id !== 'actions')
  }, [columns])

  return (
    <Card sx={{ boxShadow: 0, width: '100%' }}>
      <CardHeader
        title={dictionary['module_1'].safetyPolicy.Policies_List}
        className='flex flex-wrap gap-4'
        action={
          <div className='flex items-center gap-2'>
            {/* <DebouncedInput
              value={queryParams.SearchTerm ?? ''}
              onChange={value => {
                updateParams({
                  SearchTerm: String(value),
                  Page: 1
                })
              }}
              placeholder={dictionary['module_1'].safetyPolicy.Search_Policies}
              className='min-w-[200px]'
            /> */}

            <div className='flex items-center max-sm:flex-col gap-4 max-sm:is-full is-auto'>
              <PermissionGate permission={PERMISSIONS.SAFETY_POLICY.CREATE}>
                <OpenDialogOnElementClick
                  element={Button}
                  elementProps={{
                    ...buttonProps(dictionary['module_1'].safetyPolicy.Add_New_Policy, 'primary', 'contained'),
                    className: 'h-full min-w-[140px]'
                  }}
                  dialog={SafetyPolicyFormTabs}
                  dialogProps={{
                    refetch: refetch,
                    depsOptions: Options?.departments,
                    rolesOptions: Options?.roles,
                    mode: 'view'
                  }}
                />
              </PermissionGate>
              {/* <OpenDialogOnElementClick
                element={Button}
                elementProps={{
                  ...buttonProps(dictionary['shared'].Export, 'secondary', 'outlined'),
                  startIcon: <i className='ri-upload-2-line' />,
                  className: 'h-full min-w-[140px]'
                }}
                dialog={PrintTableModal}
                dialogProps={{ tableRef: tableRef }}
              /> */}
              <PermissionGate permission={PERMISSIONS.SAFETY_POLICY.VIEW}>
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
                    dataFn: () => safetyPolicyService.getPagedPolicies({ PageSize: 1000 }),
                    columns: printableColumns,
                    title: locale == 'ar' ? 'تقرير سياسات السلامة' : 'Safety Policies Report',
                    isRtl: locale == 'ar' ? true : false
                  }}
                />
                <ExportButton
                  fetcher={() => safetyPolicyService.getPagedPolicies({ PageSize: 10000 }).then(r => r.data?.data ?? [])}
                  columns={safetyPolicyExportColumns}
                  filename='safety-policies'
                  sheetName='Safety Policies'
                  title='Safety Policies Report'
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
                        <>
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
                        </>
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
                  <tr key={row.id} className={classnames({ selected: row.getIsSelected() })}>
                    {row.getVisibleCells().map(cell => (
                      <td key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</td>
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

      <ConfirmationDialog
        open={isDeleteOpen}
        setOpen={setIsDeleteOpen}
        type='delete'
        id={selectedPolicyId}
        title={dictionary['module_1'].safetyPolicy.tooltips.delete}
        refetch={refetch}
      />
    </Card>
  )
}

export default SafetyPolicyListTable
