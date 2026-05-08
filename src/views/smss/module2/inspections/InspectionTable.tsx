'use client'

import { Box, Typography, IconButton, Tooltip, Skeleton, TablePagination } from '@mui/material'
import classnames from 'classnames'
import { useDictionary } from '@/contexts/DictionaryContext'
import type { InspectionDataType } from '@/services/operations-safety-services/inspections'
import tableStyles from '@core/styles/table.module.css'
import Link from 'next/link'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'
import InspectionForm from './InspectionForm'

interface InspectionTableProps {
  data: InspectionDataType[]
  loading: boolean
  error: string | null
  pagination: {
    pageIndex: number
    pageSize: number
  }
  totalCount: number
  langValue: string
  dictionary: any
  tableRef: React.RefObject<HTMLDivElement | null>
  
  // Actions only - no internal state
  onEdit: (inspection: InspectionDataType) => void
  onDelete: (id: string, number: string) => void
  onView: (id: string) => void
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
}

const InspectionTable = ({
  data,
  loading,
  error,
  pagination,
  totalCount,
  langValue,
  dictionary,
  tableRef,
  onEdit,
  onDelete,
  onView,
  onPageChange,
  onPageSizeChange
}: InspectionTableProps) => {
  const EditButton = ({ onClick }: { onClick?: () => void }) => (
    <IconButton onClick={onClick}>
      <span className='ri-edit-line' style={{ fontSize: 20 }} className='text-blue-500 hover:text-blue-700' />
    </IconButton>
  )

  return (
    <div className='overflow-x-auto' ref={tableRef}>
      <table className={tableStyles.table}>
        <thead>
          <tr>
            <th>
              <Typography className='font-medium' color='primary.main' sx={{ fontSize: '0.85rem' }}>
                {dictionary['module_2'].inspections['inspections-list']}
              </Typography>
            </th>
            <th>
              <Typography color='text.primary' variant='body2'>
                {dictionary['module_2'].inspections['template-name']}
              </Typography>
            </th>
            <th>
              <Typography color='text.primary' variant='body2'>
                {dictionary['module_2'].inspections['inspection-location']}
              </Typography>
            </th>
            <th>
              <Typography color='text.primary' variant='body2'>
                {dictionary['module_2'].inspections['inspection-department']}
              </Typography>
            </th>
            <th>
              <Typography color='text.primary' variant='body2'>
                {dictionary['module_2'].inspections['inspection-inspector']}
              </Typography>
            </th>
            <th>
              <Typography color='text.primary' variant='body2'>
                {dictionary['module_2'].inspections['scheduled-date']}
              </Typography>
            </th>
            <th>
              <Typography color='text.primary' variant='body2'>
                {dictionary['module_2'].inspections['inspection-status']}
              </Typography>
            </th>
            <th>
              <Typography color='text.primary' variant='body2'>
                {dictionary['navigation'].actions}
              </Typography>
            </th>
          </tr>
        </thead>
        {loading ? (
          [...Array(pagination.pageSize)].map((_, index) => (
            <tr key={`skeleton-${index}`}>
              {[...Array(8)].map((_, colIndex) => (
                <td key={`col-${colIndex}`}>
                  <Skeleton variant='text' animation='wave' height={24} width={colIndex === 0 ? '80%' : '60%'} />
                </td>
              ))}
            </tr>
          ))
        ) : error ? (
          <tbody>
            <tr>
              <td colSpan={8} className='text-center py-4'>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
                  <i className='ri-error-warning-line text-xl text-(--mui-palette-error-main)' />
                  <Typography
                    variant='body2'
                    sx={{
                      color: 'error.main',
                      fontWeight: 500
                    }}
                  >
                    {error}
                  </Typography>
                </Box>
              </td>
            </tr>
          </tbody>
        ) : data.length === 0 ? (
          <tbody>
            <tr>
              <td colSpan={8} className='text-center py-4'>
                {dictionary['shared'].No_data_available}
              </td>
            </tr>
          </tbody>
        ) : (
          <tbody>
            {data.map((inspection) => {
              const date = new Date(inspection.scheduledDate)
              const dateObj = new Date(date)
              const currentLocale = langValue === 'ar' ? 'ar-EG' : 'en-US'

              return (
                <tr
                  key={inspection.id}
                  className={classnames('cursor-pointer transition-colors duration-200', 'hover:bg-white/8')}
                  onClick={() => onView(inspection.id)}
                >
                  <td>
                    <Typography className='font-medium' color='primary.main' sx={{ fontSize: '0.85rem' }}>
                      {inspection.inspectionNumber}
                    </Typography>
                  </td>
                  <td>
                    <Typography color='text.primary' variant='body2'>
                      {inspection.templateName}
                    </Typography>
                  </td>
                  <td>
                    <Typography color='text.primary' variant='body2'>
                      {langValue === 'ar' ? inspection.locationAr : inspection.location}
                    </Typography>
                  </td>
                  <td>
                    <Typography color='text.primary' variant='body2'>
                      {inspection.departmentName}
                    </Typography>
                  </td>
                  <td>
                    <Typography color='text.primary' variant='body2' sx={{ fontWeight: 500 }}>
                      {inspection.inspectorName}
                    </Typography>
                  </td>
                  <td>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                      <Typography variant='body2' sx={{ fontWeight: '600', color: 'text.primary' }}>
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
                        <i className='ri-time-line' style={{ fontSize: 14, strokeWidth: 2.5 }} />
                        {dateObj.toLocaleTimeString(currentLocale, {
                          hour: '2-digit',
                          minute: '2-digit',
                          hour12: true
                        })}
                      </Typography>
                    </Box>
                  </td>
                  <td>
                    <Box
                      component='span'
                      sx={{
                        height: 28,
                        px: 3,
                        py: 0.5,
                        borderRadius: 1,
                        bgcolor: 'action.selected',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        display: 'inline-flex',
                        alignItems: 'center',
                        border: '1px solid',
                        borderColor: 'divider'
                      }}
                    >
                      {inspection.statusColor} {langValue === 'ar' ? inspection.statusNameAr : inspection.statusName}
                    </Box>
                  </td>
                  <td onClick={e => e.stopPropagation()}>
                    <div className='flex items-center'>
                      <Link href={`/${langValue}/operations-safety/inspections/${inspection.id}`} passHref>
                        <IconButton component='a'>
                          <span className='ri-eye-line' style={{ fontSize: 24 }} />
                        </IconButton>
                      </Link>

                      <OpenDialogOnElementClick
                        element={EditButton}
                        elementProps={{}}
                        dialog={InspectionForm}
                        dialogProps={{ mode: 'edit', initialData: inspection, onSuccess: () => {} }}
                      />

                      <IconButton onClick={() => onDelete(inspection.id, inspection.inspectionNumber)}>
                        <span className='ri-delete-bin-line' style={{ fontSize: 22 }} className='text-red-500' />
                      </IconButton>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        )}
      </table>

      <TablePagination
        rowsPerPageOptions={[5, 7, 10, 25]}
        component='div'
        className='border-t'
        count={totalCount}
        rowsPerPage={pagination.pageSize}
        page={pagination.pageIndex}
        onPageChange={(_, page) => {
          onPageChange(page)
        }}
        onRowsPerPageChange={e => {
          onPageSizeChange(Number(e.target.value))
        }}
        labelRowsPerPage={dictionary['shared']?.Rows_Per_Page}
        labelDisplayedRows={({ from, to, count }) => `${from}-${to} ${dictionary['shared']?.of} ${count}`}
      />
    </div>
  )
}

export default InspectionTable
