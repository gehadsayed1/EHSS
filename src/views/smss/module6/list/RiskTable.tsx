'use client'

/**
 * RiskTable — presentational table.
 *
 * Receives rows and callbacks as props.
 * Owns zero state — no fetching, no modals, no dialogs.
 * All interactions are surfaced via callbacks to the container.
 */

import { useMemo } from 'react'

import {
  Box,
  Typography,
  IconButton,
  Tooltip,
  CircularProgress,
  TablePagination,
  Chip,
  Avatar,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Card,
  Divider,
  Select,
  MenuItem
} from '@mui/material'

import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { useAppPermission } from '@/hooks/usePermissions'
import type { RiskListItemDTO } from '@/services/riskService'
import type { Department } from '@/server/queries/lookupQueries'
import type { User } from '@/services/usersService'
import type { Site } from '@/services/sitesService'
import type { Activity } from '@/services/activitiesService'
import { getRiskLifecycleStatus } from '@/utils/riskLifecycle'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'
import { useDictionary } from '@/contexts/DictionaryContext'
import { useLocale } from '@/app/[lang]/(modules)/risk-management/_context/LocaleContext'

type Props = {
  rows: RiskListItemDTO[]
  totalRows: number
  page: number
  pageSize: number
  editLoadingId: string | null
  statusUpdatingId: string | null
  statuses: { status: number; statusName: string }[]
  departments: Department[]
  users: User[]
  sites: Site[]
  activities: Activity[]
  onRowClick: (id: string) => void
  onEdit: (risk: RiskListItemDTO) => void
  onDelete: (risk: RiskListItemDTO) => void
  onStatusChange: (risk: RiskListItemDTO, newStatus: number) => void
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
}

const RiskTable = ({
  rows,
  totalRows,
  page,
  pageSize,
  editLoadingId,
  statusUpdatingId,
  statuses,
  departments,
  users,
  sites,
  activities,
  onRowClick,
  onEdit,
  onDelete,
  onStatusChange,
  onPageChange,
  onPageSizeChange
}: Props) => {
  const t = useRiskTranslations()
  const dictionary = useDictionary()
  const locale = useLocale()
  const { hasPermission } = useAppPermission()

  // Build lookup maps for fast O(1) resolution
  const deptMap = useMemo(() => new Map(departments.map(d => [d.id, d])), [departments])
  const siteMap = useMemo(() => new Map(sites.map(s => [s.id, s])), [sites])
  const userMap = useMemo(() => new Map(users.map(u => [u.id, u])), [users])
  const actMap = useMemo(() => new Map(activities.map(a => [String(a.id), a])), [activities])

  const isAr = locale === 'ar'

  // Resolve a localized name: prefer the lookup nameAr/name, fall back to the API string.
  // If the lookup misses and the fallback is Arabic-only, hide it on EN locale.
  const isArabicOnly = (s: string | null | undefined) => !!s && /[\u0600-\u06FF]/.test(s) && !/[A-Za-z]/.test(s)

  const deptName = (id: string | null | undefined, fallback: string | null | undefined) => {
    if (!id) return fallback ?? null
    const d = deptMap.get(id)

    if (d) return (isAr ? d?.nameAr || d?.name : d?.name) ?? fallback ?? null
    if (!isAr && isArabicOnly(fallback)) return null
    
return fallback ?? null
  }

  const siteName = (id: string | null | undefined, fallback: string | null | undefined) => {
    if (!id) return fallback ?? null
    const s = siteMap.get(id)

    if (s) return (isAr ? s?.nameAr || s?.name : s?.name) ?? fallback ?? null
    if (!isAr && isArabicOnly(fallback)) return null
    
return fallback ?? null
  }

  const userName = (id: string | null | undefined, fallback: string | null | undefined) => {
    if (!id) return fallback ?? null
    const u = userMap.get(id)

    if (u) return (isAr ? u?.fullNameAr || u?.fullName : u?.fullName) ?? fallback ?? null
    if (!isAr && isArabicOnly(fallback)) return null
    
return fallback ?? null
  }

  const actName = (id: number | null | undefined, fallback: string | null | undefined) => {
    if (id == null) return fallback ?? null
    const a = actMap.get(String(id))

    if (a) return (isAr ? a?.nameAr || a?.name : a?.name) ?? fallback ?? null
    if (!isAr && isArabicOnly(fallback)) return null
    
return fallback ?? null
  }

  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden', borderRadius: '14px' }}>
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          overflowX: 'auto',

          // Custom scrollbar — thin, elegant, only visible on hover
          '&::-webkit-scrollbar': { height: 6 },
          '&::-webkit-scrollbar-track': { bgcolor: 'transparent' },
          '&::-webkit-scrollbar-thumb': {
            bgcolor: 'divider',
            borderRadius: 3,
            transition: 'background-color 0.2s'
          },
          '&:hover::-webkit-scrollbar-thumb': { bgcolor: 'text.disabled' },
          scrollbarWidth: 'thin',
          scrollbarColor: 'var(--mui-palette-divider) transparent'
        }}
      >
        <Table sx={{ tableLayout: 'auto', minWidth: 1100 }}>
          <TableHead>
            <TableRow sx={{ bgcolor: 'customColors.tableHeaderBg' }}>
              {[
                { key: 'risk', label: t?.table?.columns?.risk },
                { key: 'scope', label: t?.table?.columns?.scope },
                { key: 'hazard', label: t?.table?.columns?.hazard },
                { key: 'owner', label: t?.table?.columns?.owner },
                { key: 'status', label: t?.table?.columns?.status },
                { key: 'created', label: t?.table?.columns?.created }
              ].map((col, index) => (
                <TableCell
                  key={col.key}
                  sx={{
                    fontWeight: 700,
                    fontSize: '0.72rem',
                    textTransform: 'uppercase',
                    letterSpacing: 0.7,
                    color: 'text.secondary',
                    py: 1.5,
                    px: 2,
                    whiteSpace: 'nowrap',
                    ...(index === 0 && {
                      position: 'sticky',
                      left: 0,
                      zIndex: 1,
                      bgcolor: 'customColors.tableHeaderBg',
                      borderRight: '1px solid',
                      borderColor: 'divider'
                    })
                  }}
                >
                  {col.label}
                </TableCell>
              ))}
              <TableCell
                align='center'
                sx={{
                  fontWeight: 700,
                  fontSize: '0.72rem',
                  textTransform: 'uppercase',
                  letterSpacing: 0.7,
                  color: 'text.secondary',
                  py: 1.5,
                  px: 2,
                  whiteSpace: 'nowrap',
                  width: 120,
                  position: 'sticky',
                  right: 0,
                  zIndex: 1,
                  bgcolor: 'customColors.tableHeaderBg',
                  borderLeft: '1px solid',
                  borderColor: 'divider'
                }}
              >
                {t?.table?.columns?.action}
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {rows.map(risk => {
              const statusLabels: Partial<Record<import('@/types/risk/enums').RiskStatus, string>> = {
                0: t?.enums?.riskStatus?.['0'],
                1: t?.enums?.riskStatus?.['1'],
                2: t?.enums?.riskStatus?.['2'],
                3: t?.enums?.riskStatus?.['3']
              }

              const lifecycle = getRiskLifecycleStatus(risk, statusLabels)

              
return (
                <TableRow
                  key={risk.id}
                  hover
                  onClick={() => onRowClick(risk.id)}
                  sx={{ cursor: 'pointer', '&:last-child td': { border: 0 }, transition: 'background-color 0.15s' }}
                >
                  {/* Risk number + title */}
                  <TableCell
                    sx={{
                      py: 2,
                      px: 2,
                      minWidth: 300,
                      verticalAlign: 'top',
                      position: 'sticky',
                      left: 0,
                      zIndex: 1,
                      bgcolor: 'background.paper',
                      borderRight: '1px solid',
                      borderColor: 'divider'
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.25 }}>
                      <i
                        className='ri-error-warning-line'
                        style={{ fontSize: 13, color: 'var(--mui-palette-primary-main)', opacity: 0.8 }}
                      />
                      <Typography
                        variant='caption'
                        color='primary.main'
                        fontWeight={700}
                        sx={{ fontFamily: 'monospace', whiteSpace: 'nowrap' }}
                      >
                        {risk.riskNumber}
                      </Typography>
                    </Box>
                    <Typography variant='body2' fontWeight={600} sx={{ whiteSpace: 'normal', wordBreak: 'break-word' }}>
                      {locale === 'ar' && risk.titleAr ? risk.titleAr : risk.title}
                    </Typography>
                    {locale !== 'ar' && risk.titleAr && (
                      <Typography
                        variant='caption'
                        color='text.secondary'
                        dir='rtl'
                        display='block'
                        sx={{ whiteSpace: 'normal', wordBreak: 'break-word', mt: 0.25 }}
                      >
                        {risk.titleAr}
                      </Typography>
                    )}
                  </TableCell>

                  {/* Scope */}
                  <TableCell sx={{ py: 2, px: 2, minWidth: 180, verticalAlign: 'top' }}>
                    {risk.locationId || risk.locationName ? (
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75, mb: 0.5 }}>
                        <i className='ri-map-pin-line' style={{ fontSize: 13, opacity: 0.5, marginTop: 2 }} />
                        <Typography
                          variant='body2'
                          color='text.secondary'
                          sx={{ whiteSpace: 'normal', wordBreak: 'break-word' }}
                        >
                          {siteName(risk.locationId, risk.locationName)}
                        </Typography>
                      </Box>
                    ) : null}
                    {risk.departmentId || risk.departmentName ? (
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75 }}>
                        <i className='ri-building-line' style={{ fontSize: 13, opacity: 0.5, marginTop: 2 }} />
                        <Typography
                          variant='body2'
                          color='text.secondary'
                          sx={{ whiteSpace: 'normal', wordBreak: 'break-word' }}
                        >
                          {deptName(risk.departmentId, risk.departmentName)}
                        </Typography>
                      </Box>
                    ) : null}
                    {!risk.locationId && !risk.locationName && !risk.departmentId && !risk.departmentName && (
                      <Typography variant='body2' color='text.disabled'>
                        —
                      </Typography>
                    )}
                  </TableCell>

                  {/* Hazard icon */}
                  <TableCell sx={{ py: 2, px: 2, minWidth: 160, verticalAlign: 'top' }}>
                    {risk.hazardIconUrl ? (
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75 }}>
                        <Avatar
                          src={risk.hazardIconUrl}
                          alt={risk.hazardIcon}
                          sx={{ width: 32, height: 32, flexShrink: 0 }}
                        />
                        {risk.hazardIcon && (
                          <Typography
                            variant='caption'
                            color='text.secondary'
                            sx={{ whiteSpace: 'normal', wordBreak: 'break-word' }}
                          >
                            {risk.hazardIcon}
                          </Typography>
                        )}
                      </Box>
                    ) : risk.hazardIcon ? (
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75 }}>
                        <Box
                          sx={{
                            width: 28,
                            height: 28,
                            borderRadius: '8px',
                            bgcolor: 'warning.lighter',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                          }}
                        >
                          <i
                            className='ri-alert-line'
                            style={{ fontSize: 14, color: 'var(--mui-palette-warning-main)' }}
                          />
                        </Box>
                        <Typography
                          variant='caption'
                          color='text.secondary'
                          sx={{ whiteSpace: 'normal', wordBreak: 'break-word' }}
                        >
                          {risk.hazardIcon}
                        </Typography>
                      </Box>
                    ) : (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <i className='ri-alert-line' style={{ fontSize: 14, opacity: 0.25 }} />
                        <Typography variant='body2' color='text.disabled'>
                          —
                        </Typography>
                      </Box>
                    )}
                  </TableCell>

                  {/* Owner */}
                  <TableCell sx={{ py: 2, px: 2, minWidth: 180, verticalAlign: 'top' }}>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75, mb: 0.4 }}>
                      <i
                        className='ri-user-star-line'
                        style={{ fontSize: 13, color: 'var(--mui-palette-primary-main)', opacity: 0.8, marginTop: 2 }}
                      />
                      <Typography
                        variant='body2'
                        fontWeight={600}
                        sx={{ whiteSpace: 'normal', wordBreak: 'break-word' }}
                      >
                        {userName(risk.riskOwnerId, risk.riskOwnerName) || '—'}
                      </Typography>
                    </Box>
                    {risk.responsibleDepartmentId || risk.responsibleDepartmentName ? (
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75 }}>
                        <i className='ri-building-line' style={{ fontSize: 12, opacity: 0.45, marginTop: 2 }} />
                        <Typography
                          variant='caption'
                          color='text.secondary'
                          sx={{ whiteSpace: 'normal', wordBreak: 'break-word' }}
                        >
                          {deptName(risk.responsibleDepartmentId, risk.responsibleDepartmentName)}
                        </Typography>
                      </Box>
                    ) : risk.responsiblePartyId || risk.responsiblePartyName ? (
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75 }}>
                        <i className='ri-user-line' style={{ fontSize: 12, opacity: 0.45, marginTop: 2 }} />
                        <Typography
                          variant='caption'
                          color='text.secondary'
                          sx={{ whiteSpace: 'normal', wordBreak: 'break-word' }}
                        >
                          {userName(risk.responsiblePartyId, risk.responsiblePartyName)}
                        </Typography>
                      </Box>
                    ) : null}
                  </TableCell>

                  {/* Status inline select — always visible, editable only with EDIT permission */}
                  <TableCell
                    sx={{ py: 2, px: 2, minWidth: 150, verticalAlign: 'top' }}
                    onClick={e => e.stopPropagation()}
                  >
                    {hasPermission(PERMISSIONS.RISKS.EDIT) ? (
                      <Select
                        size='small'
                        value={lifecycle.status}
                        disabled={statusUpdatingId === risk.id}
                        onChange={e => onStatusChange(risk, Number(e.target.value))}
                        renderValue={() => (
                          <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
                            {statusUpdatingId === risk.id ? (
                              <CircularProgress size={12} />
                            ) : (
                              <span style={{ fontSize: 12, lineHeight: 1 }}>{lifecycle.statusColor}</span>
                            )}
                            <Typography variant='caption' fontWeight={600} sx={{ whiteSpace: 'nowrap' }}>
                              {lifecycle.statusName}
                            </Typography>
                          </Box>
                        )}
                        sx={{
                          borderRadius: '100px',
                          bgcolor: 'action.selected',
                          border: '1px solid',
                          borderColor: 'divider',
                          '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
                          '& .MuiSelect-select': { py: 0.5, px: 1.25 },
                          fontSize: '0.75rem',
                          minWidth: 130
                        }}
                      >
                        {statuses.map(s => (
                          <MenuItem key={s.status} value={s.status}>
                            <Typography variant='caption' fontWeight={600}>
                              {s.statusName}
                            </Typography>
                          </MenuItem>
                        ))}
                      </Select>
                    ) : (
                      <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
                        <span style={{ fontSize: 12, lineHeight: 1 }}>{lifecycle.statusColor}</span>
                        <Typography variant='caption' fontWeight={600} sx={{ whiteSpace: 'nowrap' }}>
                          {lifecycle.statusName}
                        </Typography>
                      </Box>
                    )}
                  </TableCell>

                  {/* Created */}
                  <TableCell sx={{ py: 2, px: 2, minWidth: 160, verticalAlign: 'top' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.25 }}>
                      <i className='ri-calendar-line' style={{ fontSize: 13, opacity: 0.5 }} />
                      <Typography variant='body2'>{new Date(risk.createdAt).toLocaleDateString()}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75 }}>
                      <i className='ri-user-line' style={{ fontSize: 13, opacity: 0.5, marginTop: 2 }} />
                      <Typography
                        variant='caption'
                        color='text.disabled'
                        sx={{ whiteSpace: 'normal', wordBreak: 'break-word' }}
                      >
                        {userName(risk.createdById, risk.createdByName)}
                      </Typography>
                    </Box>
                  </TableCell>

                  {/* Actions */}
                  <TableCell
                    align='center'
                    sx={{
                      py: 2,
                      px: 1,
                      width: 120,
                      verticalAlign: 'top',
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
                      <PermissionGate permission={PERMISSIONS.RISKS.VIEW}>
                        <Tooltip title={t?.table?.actions?.view} arrow>
                          <IconButton size='small' onClick={() => onRowClick(risk.id)} sx={{ color: 'primary.main' }}>
                            <i className='ri-eye-line' style={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>
                      </PermissionGate>
                      <PermissionGate permission={PERMISSIONS.RISKS.EDIT}>
                        <Tooltip title={t?.table?.actions?.edit} arrow>
                          <IconButton
                            size='small'
                            onClick={() => onEdit(risk)}
                            disabled={editLoadingId === risk.id}
                            sx={{ color: 'warning.main' }}
                          >
                            {editLoadingId === risk.id ? (
                              <CircularProgress size={14} color='inherit' />
                            ) : (
                              <i className='ri-edit-line' style={{ fontSize: 16 }} />
                            )}
                          </IconButton>
                        </Tooltip>
                      </PermissionGate>
                      <PermissionGate permission={PERMISSIONS.RISKS.DELETE}>
                        <Tooltip title={t?.table?.actions?.delete} arrow>
                          <IconButton size='small' onClick={() => onDelete(risk)} sx={{ color: 'error.main' }}>
                            <i className='ri-delete-bin-line' style={{ fontSize: 16 }} />
                          </IconButton>
                        </Tooltip>
                      </PermissionGate>
                    </Box>
                  </TableCell>
                </TableRow>
              )
            })}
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
        labelRowsPerPage={dictionary['shared']?.Rows_Per_Page}
        labelDisplayedRows={({ from, to, count }) => `${from}-${to} ${dictionary['shared']?.of} ${count}`}
        sx={{ borderTop: 0 }}
      />
    </Card>
  )
}

export default RiskTable
