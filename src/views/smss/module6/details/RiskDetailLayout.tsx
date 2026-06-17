'use client'

import { useCallback, useEffect, useState } from 'react'

import { useParams, usePathname, useRouter } from 'next/navigation'

import {
  CircularProgress,
  Box,
  Typography,
  Tabs,
  Tab,
  Button,
  IconButton,
  Breadcrumbs,
  Chip,
  Link as MuiLink
} from '@mui/material'

import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import Link from '@/components/Link'
import { getRiskById } from '@/services/riskService'
import type { RiskDataType } from '@/services/riskService'
import { getUsersCached, getDepartmentsCached, getSitesCached, getActivitiesCached } from '@/services/sharedCacheUtils'
import type { Department } from '@/server/queries/lookupQueries'
import type { User } from '@/services/usersService'
import type { Site } from '@/services/sitesService'
import type { Activity } from '@/services/activitiesService'
import RiskDetailContext from './RiskDetailContext'
import { getRiskLifecycleStatus } from '@/utils/riskLifecycle'
import { useRiskTranslations } from '@/hooks/useRiskTranslations'

type Props = {
  id: string
  children: React.ReactNode

  /**
   * Optional server-side pre-fetched risk record.
   * When provided, the component skips its own initial client fetch.
   * refreshRisk() still works — it re-fetches client-side on demand.
   */
  initialRisk?: RiskDataType
}

const TAB_SLUGS = ['overview', 'controls', 'assessments', 'reviews'] as const

const RiskDetailLayout = ({ id, children, initialRisk }: Props) => {
  const { lang: locale } = useParams()
  const pathname = usePathname()
  const router = useRouter()
  const t = useRiskTranslations()

  const statusLabels: Partial<Record<import('@/types/risk/enums').RiskStatus, string>> = {
    0: t?.enums?.riskStatus?.['0'],
    1: t?.enums?.riskStatus?.['1'],
    2: t?.enums?.riskStatus?.['2'],
    3: t?.enums?.riskStatus?.['3']
  }

  const [risk, setRisk] = useState<RiskDataType | null>(initialRisk ?? null)
  const [loading, setLoading] = useState(!initialRisk)
  const [error, setError] = useState<string | null>(null)
  const [departments, setDepartments] = useState<Department[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [sites, setSites] = useState<Site[]>([])
  const [activities, setActivities] = useState<Activity[]>([])

  // Fetch lookups once on mount for name resolution in OverviewSection
  useEffect(() => {
    getDepartmentsCached()
      .then(setDepartments)
      .catch(() => {})
    getUsersCached()
      .then(setUsers)
      .catch(() => {})
    getSitesCached()
      .then(setSites)
      .catch(() => {})
    getActivitiesCached()
      .then(setActivities)
      .catch(() => {})
  }, [])

  const fetchRisk = useCallback(() => {
    if (!id) return
    setLoading(true)
    setError(null)
    getRiskById(id)
      .then(data => {
        if (!data) {
          setError(t?.detail?.notFound ?? 'Risk not found.')
        } else {
          setRisk(data)
        }
      })
      .catch(err => {
        const msg = err?.response?.data?.message || err?.message || t?.detail?.loadFailed || 'Failed to load risk.'

        setError(msg)
        console.error('[RiskDetailLayout] client fetch failed:', msg)
      })
      .finally(() => setLoading(false))
  }, [id])

  useEffect(() => {
    // Only run the initial fetch if no server-side data was provided
    if (!initialRisk) {
      fetchRisk()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const activeSlug = TAB_SLUGS.find(s => pathname.endsWith(`/${s}`)) ?? 'overview'

  const handleTabChange = (_: React.SyntheticEvent, slug: string) => {
    router.push(`/${locale}/apps/risk/${id}/${slug}`)
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress />
      </Box>
    )
  }

  if (error || !risk) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography color='error' variant='h6'>
          {error || t?.detail?.notFound}
        </Typography>
      </Box>
    )
  }

  const lifecycle = getRiskLifecycleStatus(risk, statusLabels)

  const TABS = [
    { label: t?.detail?.tabs?.overview, slug: 'overview', icon: 'ri-file-info-line' },
    { label: t?.detail?.tabs?.controls, slug: 'controls', icon: 'ri-shield-check-line' },
    { label: t?.detail?.tabs?.assessments, slug: 'assessments', icon: 'ri-survey-line' },
    { label: t?.detail?.tabs?.reviews, slug: 'reviews', icon: 'ri-search-eye-line' }
  ]

  return (
    <RiskDetailContext.Provider value={{ risk, refreshRisk: fetchRisk, departments, users, sites, activities }}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {/* Header */}
        <Box>
          <Breadcrumbs aria-label='breadcrumb' sx={{ mb: 2 }}>
            <MuiLink
              component={Link}
              href={`/${locale}/apps/risk/list`}
              sx={{
                color: 'text.secondary',
                display: 'flex',
                alignItems: 'center',
                textDecoration: 'none',
                '&:hover': { color: 'primary.main' }
              }}
            >
              <i className='ri-home-8-line' style={{ marginInlineEnd: 8, fontSize: 18 }} />
              {t?.detail?.breadcrumb}
            </MuiLink>
            <Typography color='text.primary' sx={{ display: 'flex', alignItems: 'center', fontWeight: 500 }}>
              {risk.riskNumber}
            </Typography>
          </Breadcrumbs>

          <Box
            sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
              <IconButton
                onClick={() => window.history.back()}
                sx={{ bgcolor: 'action.hover', border: '1px solid', borderColor: 'divider' }}
              >
                <i className='ri-arrow-left-line' />
              </IconButton>
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                  <Typography variant='h4' fontWeight={700} sx={{ letterSpacing: '-0.5px' }}>
                    {risk.riskNumber}
                  </Typography>
                  <Chip
                    label={`${lifecycle.statusColor} ${lifecycle.statusName}`}
                    size='small'
                    sx={{
                      bgcolor: 'var(--mui-palette-primary-lighter)',
                      color: 'primary.main',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      fontSize: '0.65rem'
                    }}
                  />
                </Box>
                <Typography
                  variant='body2'
                  color='text.secondary'
                  sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                >
                  <i className='ri-map-pin-2-line' style={{ fontSize: 14 }} />
                  {risk.locationName ?? '—'}
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', gap: 2 }}>
              <PermissionGate permission={PERMISSIONS.RISKS.VIEW}>
                <Button
                  variant='outlined'
                  color='secondary'
                  startIcon={<i className='ri-printer-line' />}
                  sx={{ borderRadius: 1 }}
                >
                  {t?.detail?.print}
                </Button>
              </PermissionGate>
              <PermissionGate permission={PERMISSIONS.RISKS.VIEW}>
                <Button
                  variant='contained'
                  startIcon={<i className='ri-share-forward-line' />}
                  sx={{ borderRadius: 1, boxShadow: '0 4px 12px rgba(var(--mui-palette-primary-mainChannel) / 0.3)' }}
                >
                  {t?.detail?.export}
                </Button>
              </PermissionGate>
            </Box>
          </Box>
        </Box>

        {/* Tab Nav + Content */}
        <Box
          sx={{
            bgcolor: 'background.paper',
            borderRadius: 0.5,
            boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
            overflow: 'hidden'
          }}
        >
          <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 2, pt: 1 }}>
            <Tabs
              value={activeSlug}
              onChange={handleTabChange}
              variant='scrollable'
              scrollButtons='auto'
              sx={{
                '& .MuiTab-root': {
                  minHeight: 64,
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  color: 'text.secondary',
                  '&.Mui-selected': { color: 'primary.main' }
                }
              }}
            >
              {TABS.map(tab => (
                <Tab
                  key={tab.slug}
                  value={tab.slug}
                  icon={<i className={tab.icon} style={{ fontSize: 20 }} />}
                  iconPosition='start'
                  label={tab.label}
                />
              ))}
            </Tabs>
          </Box>
          <Box sx={{ p: 4 }}>{children}</Box>
        </Box>
      </Box>
    </RiskDetailContext.Provider>
  )
}

export default RiskDetailLayout
