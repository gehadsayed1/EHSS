'use client'

import {
  Box,
  Typography,
  IconButton,
  Tooltip,
  CircularProgress,
  TablePagination,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Card,
  Divider,
  Switch
} from '@mui/material'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { useLookupsTranslations } from '@/hooks/useLookupsTranslations'
import { useLocale } from '@/app/[lang]/(modules)/risk-management/_context/LocaleContext'
import { useDictionary } from '@/contexts/DictionaryContext'
import type { RegionListItemDTO } from '@/services/lookupService'

type Props = {
  rows: RegionListItemDTO[]
  totalRows: number
  page: number
  pageSize: number
  editLoadingId: number | null
  toggleLoadingId: number | null
  /** Map of regionCode → city count, computed in the container */
  cityCountMap: Map<string, number>
  onEdit: (item: RegionListItemDTO) => void
  onDelete: (item: RegionListItemDTO) => void
  onToggle: (item: RegionListItemDTO) => void
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
}

const colHeaderSx = {
  fontWeight: 700,
  fontSize: '0.72rem',
  textTransform: 'uppercase' as const,
  letterSpacing: 0.7,
  color: 'text.secondary',
  py: 1.5,
  px: 2,
  whiteSpace: 'nowrap' as const
}

const RegionsTable = ({
  rows,
  totalRows,
  page,
  pageSize,
  editLoadingId,
  toggleLoadingId,
  cityCountMap,
  onEdit,
  onDelete,
  onToggle,
  onPageChange,
  onPageSizeChange
}: Props) => {
  const t = useLookupsTranslations()
  const locale = useLocale()
  const dictionary = useDictionary()
  const isAr = locale === 'ar'

  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden', borderRadius: '14px' }}>
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          overflowX: 'auto',
          '&::-webkit-scrollbar': { height: 6 },
          '&::-webkit-scrollbar-track': { bgcolor: 'transparent' },
          '&::-webkit-scrollbar-thumb': { bgcolor: 'divider', borderRadius: 3 },
          '&:hover::-webkit-scrollbar-thumb': { bgcolor: 'text.disabled' },
          scrollbarWidth: 'thin',
          scrollbarColor: 'var(--mui-palette-divider) transparent'
        }}
      >
        <Table sx={{ tableLayout: 'auto', minWidth: 900 }}>
          <TableHead>
            <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
              <TableCell
                sx={{
                  ...colHeaderSx,
                  position: 'sticky',
                  left: 0,
                  zIndex: 1,
                  bgcolor: 'customColors.tableHeaderBg',
                  borderRight: '1px solid',
                  borderColor: 'divider'
                }}
              >
                {t?.regions?.columns?.code ?? 'Code'}
              </TableCell>
              <TableCell sx={colHeaderSx}>{t?.regions?.columns?.name ?? 'Name'}</TableCell>
              <TableCell sx={colHeaderSx}>{t?.regions?.columns?.description ?? 'Description'}</TableCell>
              <TableCell sx={colHeaderSx}>{t?.regions?.columns?.displayOrder ?? 'Order'}</TableCell>
              <TableCell sx={colHeaderSx}>{t?.regions?.columns?.cities ?? 'Cities'}</TableCell>
              <TableCell sx={colHeaderSx}>{t?.regions?.columns?.status ?? 'Status'}</TableCell>
              <TableCell sx={colHeaderSx}>{t?.regions?.columns?.createdAt ?? 'Created At'}</TableCell>
              <TableCell
                align='center'
                sx={{
                  ...colHeaderSx,
                  position: 'sticky',
                  right: 0,
                  zIndex: 1,
                  bgcolor: 'customColors.tableHeaderBg',
                  borderLeft: '1px solid',
                  borderColor: 'divider',
                  width: 120
                }}
              >
                {t?.regions?.columns?.actions ?? 'Actions'}
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map(item => (
              <TableRow
                key={item.id}
                hover
                sx={{ '&:last-child td': { border: 0 }, transition: 'background-color 0.15s' }}
              >
                <TableCell
                  sx={{
                    py: 2,
                    px: 2,
                    position: 'sticky',
                    left: 0,
                    zIndex: 1,
                    bgcolor: 'background.paper',
                    borderRight: '1px solid',
                    borderColor: 'divider',
                    minWidth: 120
                  }}
                >
                  <Typography variant='caption' color='primary.main' fontWeight={700} sx={{ fontFamily: 'monospace' }}>
                    {item.code}
                  </Typography>
                </TableCell>
                <TableCell sx={{ py: 2, px: 2, minWidth: 200 }}>
                  <Typography variant='body2' fontWeight={600}>
                    {isAr && item.nameAr ? item.nameAr : item.name}
                  </Typography>
                  {!isAr && item.nameAr && (
                    <Typography variant='caption' color='text.secondary' dir='rtl' display='block'>
                      {item.nameAr}
                    </Typography>
                  )}
                </TableCell>
                <TableCell sx={{ py: 2, px: 2, minWidth: 220 }}>
                  {item.description || item.descriptionAr ? (
                    <Typography
                      variant='body2'
                      color='text.secondary'
                      sx={{ whiteSpace: 'normal', wordBreak: 'break-word' }}
                    >
                      {isAr && item.descriptionAr ? item.descriptionAr : (item.description ?? '—')}
                    </Typography>
                  ) : (
                    <Typography variant='body2' color='text.disabled'>
                      —
                    </Typography>
                  )}
                </TableCell>
                <TableCell sx={{ py: 2, px: 2, minWidth: 80 }}>
                  <Typography variant='body2'>{item.displayOrder}</Typography>
                </TableCell>
                {/* Cities count */}
                <TableCell sx={{ py: 2, px: 2, minWidth: 100 }}>
                  {(() => {
                    const count = cityCountMap.get(item.code) ?? 0
                    return (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                        <i className='ri-building-4-line' style={{ fontSize: 13, opacity: 0.5 }} />
                        <Chip
                          label={count}
                          size='small'
                          color={count > 0 ? 'info' : 'default'}
                          variant={count > 0 ? 'filled' : 'outlined'}
                          sx={{ height: 20, fontSize: '0.72rem', fontWeight: 700, '& .MuiChip-label': { px: 0.75 } }}
                        />
                      </Box>
                    )
                  })()}
                </TableCell>
                <TableCell sx={{ py: 2, px: 2, minWidth: 130 }} onClick={e => e.stopPropagation()}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {toggleLoadingId === item.id ? (
                      <CircularProgress size={16} />
                    ) : (
                      <Switch
                        size='small'
                        checked={item.isActive}
                        onChange={() => onToggle(item)}
                        sx={{
                          '& .MuiSwitch-switchBase.Mui-checked': { color: 'primary.main' },
                          '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { bgcolor: 'primary.main' }
                        }}
                      />
                    )}
                    <Chip
                      label={item.isActive ? (t?.common?.active ?? 'Active') : (t?.common?.inactive ?? 'Inactive')}
                      size='small'
                      color={item.isActive ? 'success' : 'default'}
                      variant='outlined'
                      sx={{ fontSize: '0.7rem', height: 22 }}
                    />
                  </Box>
                </TableCell>
                <TableCell sx={{ py: 2, px: 2, minWidth: 130 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                    <i className='ri-calendar-line' style={{ fontSize: 13, opacity: 0.5 }} />
                    <Typography variant='body2'>{new Date(item.createdAt).toLocaleDateString()}</Typography>
                  </Box>
                </TableCell>
                <TableCell
                  align='center'
                  sx={{
                    py: 2,
                    px: 1,
                    width: 120,
                    position: 'sticky',
                    right: 0,
                    zIndex: 1,
                    bgcolor: 'background.paper',
                    borderLeft: '1px solid',
                    borderColor: 'divider'
                  }}
                  onClick={e => e.stopPropagation()}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'center', gap: 0.5 }}>
                    <PermissionGate permission={PERMISSIONS.LOOKUPS.EDIT}>
                      <Tooltip title={t?.common?.edit ?? 'Edit'} arrow>
                        <IconButton
                          size='small'
                          onClick={() => onEdit(item)}
                          disabled={editLoadingId === item.id}
                          sx={{ color: 'warning.main' }}
                        >
                          {editLoadingId === item.id ? (
                            <CircularProgress size={14} color='inherit' />
                          ) : (
                            <i className='ri-edit-line' style={{ fontSize: 16 }} />
                          )}
                        </IconButton>
                      </Tooltip>
                    </PermissionGate>
                    <PermissionGate permission={PERMISSIONS.LOOKUPS.DELETE}>
                      <Tooltip title={t?.common?.delete ?? 'Delete'} arrow>
                        <IconButton size='small' onClick={() => onDelete(item)} sx={{ color: 'error.main' }}>
                          <i className='ri-delete-bin-line' style={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                    </PermissionGate>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      <Divider />
      <TablePagination
        component='div'
        count={totalRows}
        page={page}
        onPageChange={(_, p) => onPageChange(p)}
        rowsPerPage={pageSize}
        onRowsPerPageChange={e => onPageSizeChange(Number(e.target.value))}
        rowsPerPageOptions={[5, 10, 25, 50]}
        labelRowsPerPage={(dictionary as any)['shared']?.Rows_Per_Page}
        labelDisplayedRows={({ from, to, count }) =>
          `${from}-${to} ${(dictionary as any)['shared']?.of ?? 'of'} ${count}`
        }
        sx={{ borderTop: 0 }}
      />
    </Card>
  )
}

export default RegionsTable
