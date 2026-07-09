'use client'

/**
 * LookupStatisticsView — statistics dashboard for the Lookups module.
 *
 * W4 FIX: "Distribution" heading now uses t?.statistics?.distribution.
 * PART 2: Includes LookupRelationsGraph for Region → City → Activity visualization.
 */

import { useEffect, useState } from 'react'
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Grid,
  Typography,
  Skeleton,
  Chip,
  Divider,
  Avatar,
  Alert,
  Snackbar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
  CircularProgress
} from '@mui/material'
import { useLookupsTranslations } from '@/hooks/useLookupsTranslations'
import { useLocale } from '@/app/[lang]/(modules)/risk-management/_context/LocaleContext'
import { getLookupSummary, getLookupAll } from '@/services/lookupService'
import type {
  LookupSummaryResponse,
  RegionDataType,
  CityListItemDTO,
  ActivityListItemDTO
} from '@/services/lookupService'
import LookupRelationsGraph from './LookupRelationsGraph'
import AddActivityModal from '../AddActivityModal'
import AddRegionModal from '../AddRegionModal'
import AddCityModal from '../AddCityModal'
import { deleteActivityAction } from '@/server/actions/activityActions'
import { deleteRegionAction } from '@/server/actions/regionActions'
import { deleteCityAction } from '@/server/actions/cityActions'
import ExportButton from '@/components/shared/ExportButton'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { regionExportColumns } from '@/utils/exportColumns'

// ─── KPI Card ─────────────────────────────────────────────────────────────────

type KpiCardProps = { label: string; value: number; icon: string; color: string; loading: boolean }

const KpiCard = ({ label, value, icon, color, loading }: KpiCardProps) => (
  <Card
    elevation={0}
    sx={{
      border: '1px solid',
      borderColor: 'divider',
      borderRadius: '14px',
      height: '100%',
      position: 'relative',
      overflow: 'hidden',
      transition: 'transform 0.2s, box-shadow 0.2s',
      '&:hover': { transform: 'translateY(-2px)', boxShadow: `0 8px 24px ${color}22` },
      '&::before': {
        content: '""',
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 4,
        background: `linear-gradient(90deg, ${color}, ${color}99)`
      }
    }}
  >
    <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 3, p: 3, '&:last-child': { pb: 3 } }}>
      <Box
        sx={{
          width: 56,
          height: 56,
          borderRadius: '14px',
          bgcolor: `${color}18`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          position: 'relative'
        }}
      >
        <i className={icon} style={{ fontSize: 28, color }} />
        <i
          className={icon}
          style={{ fontSize: 64, color, opacity: 0.06, position: 'absolute', right: -12, bottom: -12 }}
        />
      </Box>
      <Box>
        {loading ? (
          <>
            <Skeleton width={60} height={36} />
            <Skeleton width={100} height={18} />
          </>
        ) : (
          <>
            <Typography variant='h3' fontWeight={700} lineHeight={1.2} sx={{ color }}>
              {value ?? 0}
            </Typography>
            <Typography variant='body2' color='text.secondary' sx={{ mt: 0.5 }}>
              {label}
            </Typography>
          </>
        )}
      </Box>
    </CardContent>
  </Card>
)

// ─── Main View ────────────────────────────────────────────────────────────────

type Props = {
  initialData?: LookupSummaryResponse
  allRegions?: RegionDataType[]
  allCities?: CityListItemDTO[]
  allActivities?: ActivityListItemDTO[]
}

const LookupStatisticsView = ({
  initialData,
  allRegions: ssrRegions = [],
  allCities: ssrCities = [],
  allActivities: ssrActivities = []
}: Props) => {
  const t = useLookupsTranslations()
  const locale = useLocale()
  const isAr = locale === 'ar'
  const s = t?.statistics

  const [data, setData] = useState<LookupSummaryResponse | null>(initialData ?? null)
  const [loading, setLoading] = useState(!initialData)
  const [error, setError] = useState<string | null>(null)

  // Graph data — seeded from SSR, falls back to CSR fetch
  const [regions, setRegions] = useState<RegionDataType[]>(ssrRegions)
  const [cities, setCities] = useState<CityListItemDTO[]>(ssrCities)
  const [activities, setActivities] = useState<ActivityListItemDTO[]>(ssrActivities)
  const [graphLoading, setGraphLoading] = useState(ssrRegions.length === 0)

  // Modal state for graph CRUD actions
  const [editRegion, setEditRegion] = useState<RegionDataType | null>(null)
  const [editCity, setEditCity] = useState<CityListItemDTO | null>(null)
  const [editActivity, setEditActivity] = useState<ActivityListItemDTO | null>(null)
  const [addCityRegionCode, setAddCityRegionCode] = useState<string>('')
  const [regionModalOpen, setRegionModalOpen] = useState(false)
  const [cityModalOpen, setCityModalOpen] = useState(false)
  const [activityModalOpen, setActivityModalOpen] = useState(false)
  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean
    type: 'region' | 'city' | 'activity'
    id: number
    label: string
    deleting: boolean
  } | null>(null)
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  })

  const showSnackbar = (message: string, severity: 'success' | 'error') =>
    setSnackbar({ open: true, message, severity })

  // Fetch summary if not SSR-provided
  useEffect(() => {
    if (initialData) return
    getLookupSummary()
      .then(setData)
      .catch(() => setError(s?.loadFailed ?? 'Failed to load statistics'))
      .finally(() => setLoading(false))
  }, [])

  // Fetch graph data if not SSR-provided
  useEffect(() => {
    if (ssrRegions.length > 0) {
      setGraphLoading(false)
      return
    }
    getLookupAll()
      .then(all => {
        setRegions(all.regions)
        setCities(all.cities)
        setActivities(all.activities)
      })
      .catch(() => {})
      .finally(() => setGraphLoading(false))
  }, [])

  const refreshGraph = async () => {
    try {
      const all = await getLookupAll()
      setRegions(all.regions)
      setCities(all.cities)
      setActivities(all.activities)
    } catch {}
  }

  const handleDeleteConfirm = async () => {
    if (!deleteDialog) return
    setDeleteDialog(d => (d ? { ...d, deleting: true } : null))
    let result
    if (deleteDialog.type === 'region') result = await deleteRegionAction(deleteDialog.id)
    else if (deleteDialog.type === 'city') result = await deleteCityAction(deleteDialog.id)
    else result = await deleteActivityAction(deleteDialog.id)

    if (result.success) {
      showSnackbar(s?.deleteDialog?.deleteSuccess ?? 'Deleted successfully', 'success')
      await refreshGraph()
    } else {
      showSnackbar(result.error ?? s?.deleteDialog?.deleteFailed ?? 'Delete failed', 'error')
    }
    setDeleteDialog(null)
  }

  const total = (data?.activitiesCount ?? 0) + (data?.citiesCount ?? 0) + (data?.regionsCount ?? 0)

  if (error) {
    return (
      <Box sx={{ p: 6, textAlign: 'center' }}>
        <i className='ri-error-warning-line' style={{ fontSize: 48, color: 'var(--mui-palette-error-main)' }} />
        <Typography color='error' variant='h6' sx={{ mt: 2 }}>
          {error}
        </Typography>
      </Box>
    )
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {/* Page Header */}
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: '14px',
              bgcolor: 'primary.lighter',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            <i className='ri-bar-chart-2-line' style={{ fontSize: 24, color: 'var(--mui-palette-primary-main)' }} />
          </Box>
          <Box>
            <Typography variant='h4' fontWeight={700}>
              {s?.title ?? 'Lookup Statistics'}
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              {s?.subtitle ?? 'Overview of all lookup data'}
            </Typography>
          </Box>
        </Box>
        <ExportButton
          fetcher={async () => {
            const all = await getLookupAll()
            return all.regions ?? []
          }}
          columns={regionExportColumns}
          filename="Lookup_Regions"
          sheetName="Regions"
          title="Regions"
          langValue={locale}
          dataReady={regions.length > 0}
          permission={PERMISSIONS.EXPORT.ANY}
        />
      </Box>

      {/* KPI Cards */}
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <KpiCard
            label={s?.cards?.activities ?? 'Activities'}
            value={data?.activitiesCount ?? 0}
            icon='ri-run-line'
            color='var(--mui-palette-primary-main)'
            loading={loading}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <KpiCard
            label={s?.cards?.regions ?? 'Regions'}
            value={data?.regionsCount ?? 0}
            icon='ri-map-2-line'
            color='var(--mui-palette-info-main)'
            loading={loading}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <KpiCard
            label={s?.cards?.cities ?? 'Cities'}
            value={data?.citiesCount ?? 0}
            icon='ri-building-4-line'
            color='var(--mui-palette-success-main)'
            loading={loading}
          />
        </Grid>
      </Grid>

      {/* ── Relationship Graph (Part 2) ── */}
      <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px' }}>
        <CardHeader
          title={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box
                sx={{
                  width: 32,
                  height: 32,
                  borderRadius: '8px',
                  bgcolor: 'primary.lighter',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <i className='ri-node-tree' style={{ fontSize: 16, color: 'var(--mui-palette-primary-main)' }} />
              </Box>
              <Typography variant='h6' fontWeight={700}>
                {s?.relationshipGraph ?? 'Relationship Graph'}
              </Typography>
            </Box>
          }
          subheader={
            <Typography variant='body2' color='text.secondary' sx={{ mt: 0.5 }}>
              {s?.relationshipGraphSubtitle ?? 'Region → City → Activity hierarchy'}
            </Typography>
          }
        />
        <Divider />
        <CardContent>
          {graphLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
              <CircularProgress size={32} />
            </Box>
          ) : (
            <LookupRelationsGraph
              regions={regions}
              cities={cities}
              activities={activities}
              onEditRegion={r => {
                setEditRegion(r)
                setRegionModalOpen(true)
              }}
              onDeleteRegion={r =>
                setDeleteDialog({
                  open: true,
                  type: 'region',
                  id: r.id,
                  label: isAr && r.nameAr ? r.nameAr : r.name,
                  deleting: false
                })
              }
              onEditCity={c => {
                setEditCity(c)
                setCityModalOpen(true)
              }}
              onDeleteCity={c =>
                setDeleteDialog({
                  open: true,
                  type: 'city',
                  id: c.id,
                  label: isAr && c.nameAr ? c.nameAr : c.name,
                  deleting: false
                })
              }
              onEditActivity={a => {
                setEditActivity(a)
                setActivityModalOpen(true)
              }}
              onDeleteActivity={a =>
                setDeleteDialog({
                  open: true,
                  type: 'activity',
                  id: a.id,
                  label: isAr && a.nameAr ? a.nameAr : a.name,
                  deleting: false
                })
              }
              onAddCity={code => {
                setAddCityRegionCode(code)
                setEditCity(null)
                setCityModalOpen(true)
              }}
              onAddActivity={() => {
                setEditActivity(null)
                setActivityModalOpen(true)
              }}
            />
          )}
        </CardContent>
      </Card>

      {/* ── Cities per Region ── */}
      {regions.length > 0 && (
        <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px' }}>
          {/* Section header */}
          <CardHeader
            title={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: '10px',
                    background: 'linear-gradient(135deg, var(--mui-palette-info-light), var(--mui-palette-info-dark))',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 4px 12px rgba(var(--mui-palette-info-mainChannel) / 0.35)'
                  }}
                >
                  <i className='ri-map-pin-2-fill' style={{ fontSize: 18, color: 'white' }} />
                </Box>
                <Box>
                  <Typography variant='h6' fontWeight={700}>
                    {s?.citiesPerRegion ?? 'Cities per Region'}
                  </Typography>
                  <Typography variant='body2' color='text.secondary'>
                    {s?.citiesPerRegionSubtitle ?? 'How many cities belong to each region'}
                  </Typography>
                </Box>
                {/* Summary totals pill */}
                <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Chip
                    icon={<i className='ri-map-2-line' style={{ fontSize: 13 }} />}
                    label={`${regions.length} ${s?.cards?.regions ?? 'Regions'}`}
                    size='small'
                    variant='outlined'
                    color='info'
                    sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                  />
                  <Chip
                    icon={<i className='ri-building-4-line' style={{ fontSize: 13 }} />}
                    label={`${cities.length} ${s?.cards?.cities ?? 'Cities'}`}
                    size='small'
                    color='info'
                    sx={{ fontWeight: 600, fontSize: '0.75rem' }}
                  />
                </Box>
              </Box>
            }
          />
          <Divider />

          <CardContent sx={{ p: 3 }}>
            {/* Legend */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: 'success.main' }} />
                <Typography variant='caption' color='text.secondary' fontWeight={600}>
                  {s?.active ?? 'Active'}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: 'action.disabled' }} />
                <Typography variant='caption' color='text.secondary' fontWeight={600}>
                  {s?.inactive ?? 'Inactive'}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <Box sx={{ width: 10, height: 10, borderRadius: '3px', bgcolor: 'warning.main' }} />
                <Typography variant='caption' color='text.secondary' fontWeight={600}>
                  {s?.noCities ?? 'No cities'}
                </Typography>
              </Box>
            </Box>

            {/* Region cards grid */}
            <Grid container spacing={2.5}>
              {regions.map((region, idx) => {
                const regionCities = cities.filter(c => c.regionCode === region.code)
                const activeCities = regionCities.filter(c => c.isActive).length
                const inactiveCities = regionCities.length - activeCities
                const total = regionCities.length
                const maxCities = Math.max(...regions.map(r => cities.filter(c => c.regionCode === r.code).length), 1)
                const fillPct = total === 0 ? 0 : Math.round((total / maxCities) * 100)
                const activePct = total === 0 ? 0 : Math.round((activeCities / total) * 100)
                const regionName = isAr && region.nameAr ? region.nameAr : region.name
                const isEmpty = total === 0

                // Cycle through accent colors for visual variety
                const ACCENTS = [
                  {
                    main: 'var(--mui-palette-info-main)',
                    light: 'var(--mui-palette-info-lighter)',
                    channel: 'var(--mui-palette-info-mainChannel)'
                  },
                  {
                    main: 'var(--mui-palette-primary-main)',
                    light: 'var(--mui-palette-primary-lighter)',
                    channel: 'var(--mui-palette-primary-mainChannel)'
                  },
                  {
                    main: 'var(--mui-palette-success-main)',
                    light: 'var(--mui-palette-success-lighter)',
                    channel: 'var(--mui-palette-success-mainChannel)'
                  },
                  {
                    main: 'var(--mui-palette-warning-main)',
                    light: 'var(--mui-palette-warning-lighter)',
                    channel: 'var(--mui-palette-warning-mainChannel)'
                  },
                  {
                    main: 'var(--mui-palette-error-main)',
                    light: 'var(--mui-palette-error-lighter)',
                    channel: 'var(--mui-palette-error-mainChannel)'
                  }
                ]
                const accent = isEmpty
                  ? {
                      main: 'var(--mui-palette-action-disabled)',
                      light: 'var(--mui-palette-action-hover)',
                      channel: '0,0,0'
                    }
                  : ACCENTS[idx % ACCENTS.length]

                return (
                  <Grid size={{ xs: 12, sm: 6, md: 4 }} key={region.code}>
                    <Box
                      sx={{
                        border: '1px solid',
                        borderColor: isEmpty ? 'divider' : `rgba(${accent.channel} / 0.25)`,
                        borderRadius: '14px',
                        overflow: 'hidden',
                        bgcolor: 'background.paper',
                        transition: 'transform 0.2s, box-shadow 0.2s',
                        '&:hover': {
                          transform: 'translateY(-3px)',
                          boxShadow: isEmpty
                            ? '0 6px 20px rgba(0,0,0,0.06)'
                            : `0 8px 24px rgba(${accent.channel} / 0.18)`
                        },
                        position: 'relative',
                        '&::before': {
                          content: '""',
                          position: 'absolute',
                          top: 0,
                          left: 0,
                          right: 0,
                          height: 3,
                          background: isEmpty
                            ? 'var(--mui-palette-divider)'
                            : `linear-gradient(90deg, ${accent.main}, ${accent.main}66)`
                        }
                      }}
                    >
                      {/* Card top: region identity */}
                      <Box sx={{ px: 2.5, pt: 2.5, pb: 1.5 }}>
                        <Box
                          sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 1.5 }}
                        >
                          {/* Icon + name */}
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                            <Box
                              sx={{
                                width: 38,
                                height: 38,
                                borderRadius: '10px',
                                bgcolor: accent.light,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0
                              }}
                            >
                              <i
                                className={isEmpty ? 'ri-map-2-line' : 'ri-map-pin-2-fill'}
                                style={{ fontSize: 18, color: accent.main }}
                              />
                            </Box>
                            <Box sx={{ minWidth: 0 }}>
                              <Typography variant='body2' fontWeight={700} noWrap sx={{ maxWidth: 130 }}>
                                {regionName}
                              </Typography>
                              <Typography
                                variant='caption'
                                color='text.disabled'
                                sx={{ fontFamily: 'monospace', fontSize: '0.7rem' }}
                              >
                                {region.code}
                              </Typography>
                            </Box>
                          </Box>

                          {/* Total badge */}
                          <Box
                            sx={{
                              minWidth: 40,
                              height: 40,
                              borderRadius: '10px',
                              bgcolor: isEmpty ? 'action.hover' : accent.light,
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0
                            }}
                          >
                            <Typography
                              variant='h6'
                              fontWeight={800}
                              lineHeight={1}
                              sx={{ color: isEmpty ? 'text.disabled' : accent.main }}
                            >
                              {total}
                            </Typography>
                            <Typography
                              variant='caption'
                              color='text.disabled'
                              sx={{ fontSize: '0.6rem', lineHeight: 1.2 }}
                            >
                              {s?.cards?.cities ?? 'cities'}
                            </Typography>
                          </Box>
                        </Box>

                        {/* Empty state */}
                        {isEmpty ? (
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1,
                              py: 1,
                              px: 1.5,
                              borderRadius: '8px',
                              bgcolor: 'warning.lighter',
                              border: '1px dashed',
                              borderColor: 'warning.light'
                            }}
                          >
                            <i
                              className='ri-alert-line'
                              style={{ fontSize: 14, color: 'var(--mui-palette-warning-main)' }}
                            />
                            <Typography variant='caption' color='warning.main' fontWeight={600}>
                              {s?.noCities ?? '— no cities'}
                            </Typography>
                          </Box>
                        ) : (
                          <>
                            {/* Stacked bar: active vs inactive */}
                            <Box sx={{ mb: 1.5 }}>
                              <Box
                                sx={{
                                  height: 10,
                                  borderRadius: 5,
                                  bgcolor: 'action.hover',
                                  overflow: 'hidden',
                                  display: 'flex'
                                }}
                              >
                                {/* Active segment */}
                                <Box
                                  sx={{
                                    width: `${activePct}%`,
                                    bgcolor: 'success.main',
                                    transition: 'width 0.6s ease',
                                    borderRadius: inactiveCities === 0 ? 5 : '5px 0 0 5px'
                                  }}
                                />
                                {/* Inactive segment */}
                                {inactiveCities > 0 && (
                                  <Box
                                    sx={{
                                      flex: 1,
                                      bgcolor: 'action.selected',
                                      borderRadius: activeCities === 0 ? 5 : '0 5px 5px 0'
                                    }}
                                  />
                                )}
                              </Box>
                              {/* Fill vs max bar */}
                              <Box
                                sx={{
                                  mt: 0.75,
                                  height: 4,
                                  borderRadius: 2,
                                  bgcolor: 'action.hover',
                                  overflow: 'hidden'
                                }}
                              >
                                <Box
                                  sx={{
                                    width: `${fillPct}%`,
                                    height: '100%',
                                    bgcolor: accent.main,
                                    opacity: 0.35,
                                    transition: 'width 0.6s ease',
                                    borderRadius: 2
                                  }}
                                />
                              </Box>
                            </Box>

                            {/* Active / Inactive counts */}
                            <Box sx={{ display: 'flex', gap: 1.5 }}>
                              <Box
                                sx={{
                                  flex: 1,
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 0.75,
                                  py: 0.75,
                                  px: 1,
                                  borderRadius: '8px',
                                  bgcolor: 'success.lighter',
                                  border: '1px solid',
                                  borderColor: 'success.light'
                                }}
                              >
                                <i
                                  className='ri-checkbox-circle-fill'
                                  style={{ fontSize: 14, color: 'var(--mui-palette-success-main)' }}
                                />
                                <Box>
                                  <Typography variant='caption' fontWeight={700} color='success.main' lineHeight={1}>
                                    {activeCities}
                                  </Typography>
                                  <Typography
                                    variant='caption'
                                    color='text.secondary'
                                    display='block'
                                    sx={{ fontSize: '0.65rem', lineHeight: 1.2 }}
                                  >
                                    {s?.active ?? 'Active'}
                                  </Typography>
                                </Box>
                              </Box>
                              <Box
                                sx={{
                                  flex: 1,
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 0.75,
                                  py: 0.75,
                                  px: 1,
                                  borderRadius: '8px',
                                  bgcolor: 'action.hover',
                                  border: '1px solid',
                                  borderColor: 'divider'
                                }}
                              >
                                <i
                                  className='ri-close-circle-fill'
                                  style={{ fontSize: 14, color: 'var(--mui-palette-text-disabled)' }}
                                />
                                <Box>
                                  <Typography variant='caption' fontWeight={700} color='text.secondary' lineHeight={1}>
                                    {inactiveCities}
                                  </Typography>
                                  <Typography
                                    variant='caption'
                                    color='text.disabled'
                                    display='block'
                                    sx={{ fontSize: '0.65rem', lineHeight: 1.2 }}
                                  >
                                    {s?.inactive ?? 'Inactive'}
                                  </Typography>
                                </Box>
                              </Box>
                            </Box>
                          </>
                        )}
                      </Box>

                      {/* Card footer: active % */}
                      {!isEmpty && (
                        <Box
                          sx={{
                            px: 2.5,
                            py: 1,
                            borderTop: '1px solid',
                            borderColor: 'divider',
                            bgcolor: 'action.hover',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between'
                          }}
                        >
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <i className='ri-building-4-line' style={{ fontSize: 12, opacity: 0.5 }} />
                            <Typography variant='caption' color='text.secondary'>
                              {activePct}% {s?.active ?? 'active'}
                            </Typography>
                          </Box>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                            <i
                              className='ri-bar-chart-fill'
                              style={{ fontSize: 12, color: accent.main, opacity: 0.7 }}
                            />
                            <Typography variant='caption' sx={{ color: accent.main, fontWeight: 600 }}>
                              {fillPct}% {s?.citiesPerRegionSubtitle ? 'of max' : 'of max'}
                            </Typography>
                          </Box>
                        </Box>
                      )}
                    </Box>
                  </Grid>
                )
              })}
            </Grid>
          </CardContent>
        </Card>
      )}

      {/* Recent Activities */}
      {(data?.activities?.length ?? 0) > 0 && (
        <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '14px' }}>
          <CardHeader
            title={
              <Typography variant='h6' fontWeight={700}>
                {s?.recentActivities ?? 'Recent Activities'}
              </Typography>
            }
          />
          <Divider />
          <CardContent sx={{ p: 0 }}>
            {loading ? (
              <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
                {[1, 2, 3].map(i => (
                  <Skeleton key={i} height={48} />
                ))}
              </Box>
            ) : (
              data?.activities?.slice(0, 10).map((activity, idx) => (
                <Box
                  key={activity.id}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    px: 3,
                    py: 1.5,
                    borderBottom: idx < (data?.activities?.length ?? 0) - 1 ? '1px solid' : 'none',
                    borderColor: 'divider',
                    '&:hover': { bgcolor: 'action.hover' }
                  }}
                >
                  <Avatar
                    sx={{
                      width: 36,
                      height: 36,
                      bgcolor: 'primary.lighter',
                      color: 'primary.main',
                      fontSize: '0.75rem',
                      fontWeight: 700
                    }}
                  >
                    {activity.code?.slice(0, 2).toUpperCase()}
                  </Avatar>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography variant='body2' fontWeight={600} noWrap>
                      {isAr && activity.nameAr ? activity.nameAr : activity.name}
                    </Typography>
                    <Typography variant='caption' color='text.secondary' sx={{ fontFamily: 'monospace' }}>
                      {activity.code}
                    </Typography>
                  </Box>
                  <Chip
                    label={activity.isActive ? (t?.common?.active ?? 'Active') : (t?.common?.inactive ?? 'Inactive')}
                    size='small'
                    color={activity.isActive ? 'success' : 'default'}
                    variant='outlined'
                    sx={{ fontSize: '0.7rem', height: 22 }}
                  />
                </Box>
              ))
            )}
          </CardContent>
        </Card>
      )}

      {/* ── Graph CRUD Modals ── */}
      <AddRegionModal
        open={regionModalOpen}
        item={editRegion}
        onClose={() => {
          setRegionModalOpen(false)
          setEditRegion(null)
        }}
        onSuccess={async () => {
          showSnackbar(
            editRegion
              ? (s?.deleteDialog?.regionUpdated ?? 'Region updated')
              : (s?.deleteDialog?.regionCreated ?? 'Region created'),
            'success'
          )
          await refreshGraph()
        }}
      />

      <AddCityModal
        open={cityModalOpen}
        item={editCity}
        regions={regions}
        onClose={() => {
          setCityModalOpen(false)
          setEditCity(null)
          setAddCityRegionCode('')
        }}
        onSuccess={async () => {
          showSnackbar(
            editCity
              ? (s?.deleteDialog?.cityUpdated ?? 'City updated')
              : (s?.deleteDialog?.cityCreated ?? 'City created'),
            'success'
          )
          await refreshGraph()
        }}
      />

      <AddActivityModal
        open={activityModalOpen}
        item={editActivity}
        onClose={() => {
          setActivityModalOpen(false)
          setEditActivity(null)
        }}
        onSuccess={async () => {
          showSnackbar(
            editActivity
              ? (s?.deleteDialog?.activityUpdated ?? 'Activity updated')
              : (s?.deleteDialog?.activityCreated ?? 'Activity created'),
            'success'
          )
          await refreshGraph()
        }}
      />

      {/* Delete confirmation */}
      <Dialog
        open={!!deleteDialog?.open}
        onClose={() => !deleteDialog?.deleting && setDeleteDialog(null)}
        maxWidth='xs'
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>{s?.deleteDialog?.title ?? 'Confirm Delete'}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {(
              s?.deleteDialog?.message ?? 'Are you sure you want to delete {label}? This action cannot be undone.'
            ).replace('{label}', deleteDialog?.label ?? '')}
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
          <Button
            variant='outlined'
            color='secondary'
            onClick={() => setDeleteDialog(null)}
            disabled={deleteDialog?.deleting}
            sx={{ borderRadius: '6px' }}
          >
            {t?.common?.cancel ?? 'Cancel'}
          </Button>
          <Button
            variant='contained'
            color='error'
            onClick={handleDeleteConfirm}
            disabled={deleteDialog?.deleting}
            startIcon={
              deleteDialog?.deleting ? (
                <CircularProgress size={14} color='inherit' />
              ) : (
                <i className='ri-delete-bin-line' />
              )
            }
            sx={{ borderRadius: '6px' }}
          >
            {deleteDialog?.deleting ? (t?.common?.deleting ?? 'Deleting...') : (t?.common?.delete ?? 'Delete')}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar(s => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          severity={snackbar.severity}
          variant='filled'
          onClose={() => setSnackbar(s => ({ ...s, open: false }))}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default LookupStatisticsView
