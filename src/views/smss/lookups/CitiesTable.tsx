'use client'

/**
 * CitiesTable — presentational table.
 * Zero state, zero fetching — pure props + callbacks.
 *
 * W3 FIX: Accepts regionMap for locale-aware name resolution.
 * Never uses raw item.regionName / item.regionNameAr directly.
 */

import React, { useMemo } from 'react'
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
import type { CityListItemDTO, RegionDataType } from '@/services/lookupService'

type Props = {
  rows: CityListItemDTO[]
  totalRows: number
  page: number
  pageSize: number
  editLoadingId: number | null
  toggleLoadingId: number | null
  /** W3: Pre-built region lookup map from CitiesListTable (code → RegionDataType) */
  regionMap: Map<string, RegionDataType>
  /** Total number of active activities available in the system */
  totalActivities: number
  onEdit: (item: CityListItemDTO) => void
  onDelete: (item: CityListItemDTO) => void
  onToggle: (item: CityListItemDTO) => void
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

const CitiesTable = ({
  rows,
  totalRows,
  page,
  pageSize,
  editLoadingId,
  toggleLoadingId,
  regionMap,
  totalActivities,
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

  /**
   * W3: Resolve region name via lookup map.
   * Falls back to API field only if map misses (never hides data).
   */
  const resolveRegionName = (regionCode: string, fallbackName: string, fallbackNameAr: string): string => {
    const region = regionMap.get(regionCode)
    if (region) {
      return isAr ? region.nameAr || region.name : region.name
    }
    // Fallback to API field — never hide data
    return isAr ? fallbackNameAr || fallbackName : fallbackName
  }

  // Group rows by region for the grouped table view (Part 3)
  const groupedRows = useMemo(() => {
    const groups = new Map<string, { regionCode: string; regionLabel: string; cities: CityListItemDTO[] }>()
    rows.forEach(city => {
      if (!groups.has(city.regionCode)) {
        groups.set(city.regionCode, {
          regionCode: city.regionCode,
          regionLabel: resolveRegionName(city.regionCode, city.regionName, city.regionNameAr),
          cities: []
        })
      }
      groups.get(city.regionCode)!.cities.push(city)
    })
    return Array.from(groups.values()).sort((a, b) => a.regionCode.localeCompare(b.regionCode))
  }, [rows, regionMap, isAr])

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
                {t?.cities?.columns?.code ?? 'Code'}
              </TableCell>
              <TableCell sx={colHeaderSx}>{t?.cities?.columns?.name ?? 'Name'}</TableCell>
              <TableCell sx={colHeaderSx}>{t?.cities?.columns?.region ?? 'Region'}</TableCell>
              <TableCell sx={colHeaderSx}>{t?.cities?.columns?.displayOrder ?? 'Order'}</TableCell>
              <TableCell sx={colHeaderSx}>{t?.cities?.columns?.status ?? 'Status'}</TableCell>
              <TableCell sx={colHeaderSx}>{t?.cities?.columns?.createdAt ?? 'Created At'}</TableCell>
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
                {t?.cities?.columns?.actions ?? 'Actions'}
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {groupedRows.map(group => (
              <React.Fragment key={`group-${group.regionCode}`}>
                {/* Region section header row */}
                <TableRow>
                  <TableCell
                    colSpan={7}
                    sx={{
                      py: 1,
                      px: 2,
                      bgcolor: '#008FFB0A',
                      borderBottom: '1px solid',
                      borderColor: 'divider',
                      position: 'sticky',
                      left: 0
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box
                        sx={{
                          width: 24,
                          height: 24,
                          borderRadius: '6px',
                          bgcolor: '#008FFB18',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}
                      >
                        <i className='ri-map-2-line' style={{ fontSize: 13, color: '#008FFB' }} />
                      </Box>
                      <Typography
                        variant='caption'
                        fontWeight={700}
                        color='#008FFB'
                        sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}
                      >
                        {group.regionLabel}
                      </Typography>
                      <Chip
                        label={group.cities.length}
                        size='small'
                        sx={{
                          height: 18,
                          fontSize: '0.65rem',
                          bgcolor: '#008FFB18',
                          color: '#008FFB',
                          fontWeight: 700,
                          '& .MuiChip-label': { px: 0.75 }
                        }}
                      />
                      {/* Activities available globally */}
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, ml: 'auto' }}>
                        <i className='ri-run-line' style={{ fontSize: 12, opacity: 0.5 }} />
                        <Typography variant='caption' color='text.secondary'>
                          {totalActivities} {t?.statistics?.cards?.activities ?? 'activities'}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                </TableRow>

                {/* City rows within this region */}
                {group.cities.map(item => (
                  <TableRow
                    key={item.id}
                    hover
                    sx={{ '&:last-child td': { border: 0 }, transition: 'background-color 0.15s' }}
                  >
                    {/* Code — sticky */}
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
                        minWidth: 120,
                        pl: 3
                      }}
                    >
                      <Typography
                        variant='caption'
                        color='primary.main'
                        fontWeight={700}
                        sx={{ fontFamily: 'monospace' }}
                      >
                        {item.code}
                      </Typography>
                    </TableCell>

                    {/* Name */}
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

                    {/* Region — W3: resolved via lookup map */}
                    <TableCell sx={{ py: 2, px: 2, minWidth: 180 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                        <i className='ri-map-2-line' style={{ fontSize: 13, color: '#008FFB', opacity: 0.7 }} />
                        <Box>
                          <Typography variant='body2' color='#008FFB' fontWeight={500}>
                            {resolveRegionName(item.regionCode, item.regionName, item.regionNameAr)}
                          </Typography>
                          <Typography variant='caption' color='text.disabled' sx={{ fontFamily: 'monospace' }}>
                            {item.regionCode}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>

                    {/* Display Order */}
                    <TableCell sx={{ py: 2, px: 2, minWidth: 80 }}>
                      <Typography variant='body2'>{item.displayOrder}</Typography>
                    </TableCell>

                    {/* Status */}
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

                    {/* Created At */}
                    <TableCell sx={{ py: 2, px: 2, minWidth: 130 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                        <i className='ri-calendar-line' style={{ fontSize: 13, opacity: 0.5 }} />
                        <Typography variant='body2'>{new Date(item.createdAt).toLocaleDateString()}</Typography>
                      </Box>
                    </TableCell>

                    {/* Actions — sticky */}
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
              </React.Fragment>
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

export default CitiesTable
