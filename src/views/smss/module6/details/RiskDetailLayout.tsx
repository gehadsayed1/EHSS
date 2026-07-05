'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { useParams, usePathname, useRouter } from 'next/navigation'

import { CircularProgress, Box, Typography, Tabs, Tab, Button, Breadcrumbs, Chip, Link as MuiLink } from '@mui/material'

import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import Link from '@/components/Link'
import { DetailPageHeader } from '@/components/detail'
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
import type { RiskStatus } from '@/types/risk/enums'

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

  const statusLabels: Partial<Record<RiskStatus, string>> = {
    0: t?.enums?.riskStatus?.['0'],
    1: t?.enums?.riskStatus?.['1'],
    2: t?.enums?.riskStatus?.['2'],
    3: t?.enums?.riskStatus?.['3']
  }

  const [risk, setRisk] = useState<RiskDataType | null>(initialRisk ?? null)
  const [loading, setLoading] = useState(!initialRisk)
  const [error, setError] = useState<string | null>(null)
  const [exporting, setExporting] = useState(false)
  const [departments, setDepartments] = useState<Department[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [sites, setSites] = useState<Site[]>([])
  const [activities, setActivities] = useState<Activity[]>([])
  const printRef = useRef<HTMLDivElement>(null)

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

  const handlePrint = () => {
    window.print()
  }

  const handleExport = async () => {
    const element = printRef.current

    if (!element) return
    setExporting(true)
    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        width: 794
      })

      const imgData = canvas.toDataURL('image/jpeg', 0.95)
      const pdf = new jsPDF('p', 'mm', 'a4')
      const pdfWidth = pdf.internal.pageSize.getWidth()
      const pdfHeight = pdf.internal.pageSize.getHeight()
      const renderImgWidth = pdfWidth
      const renderImgHeight = (canvas.height * pdfWidth) / canvas.width

      let heightLeft = renderImgHeight
      let position = 0

      pdf.addImage(imgData, 'JPEG', 0, position, renderImgWidth, renderImgHeight)
      heightLeft -= pdfHeight

      while (heightLeft > 0) {
        position = heightLeft - renderImgHeight
        pdf.addPage()
        pdf.addImage(imgData, 'JPEG', 0, position, renderImgWidth, renderImgHeight)
        heightLeft -= pdfHeight
      }

      pdf.save(`Risk-Report-${risk?.riskNumber || id}.pdf`)
    } catch (error) {
      console.error('Export error:', error)
    } finally {
      setExporting(false)
    }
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
        <DetailPageHeader
          title={risk.riskNumber}
          status={{ label: lifecycle.statusName, color: 'primary' }}
          subtitle={
            <>
              <i className='ri-map-pin-2-line' style={{ fontSize: 14 }} />
              {risk.locationName ?? '—'}
            </>
          }
          breadcrumbs={
            <Breadcrumbs aria-label='breadcrumb'>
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
          }
          actions={
            <>
              <PermissionGate permission={PERMISSIONS.RISKS.VIEW}>
                <Button
                  variant='outlined'
                  color='secondary'
                  startIcon={<i className='ri-printer-line' />}
                  onClick={handlePrint}
                  sx={{ borderRadius: 1 }}
                >
                  {t?.detail?.print}
                </Button>
              </PermissionGate>
              <PermissionGate permission={PERMISSIONS.RISKS.VIEW}>
                <Button
                  variant='contained'
                  startIcon={exporting ? <CircularProgress size={16} sx={{ color: 'inherit' }} /> : <i className='ri-share-forward-line' />}
                  onClick={handleExport}
                  disabled={exporting}
                  sx={{ borderRadius: 1, boxShadow: '0 4px 12px rgba(var(--mui-palette-primary-mainChannel) / 0.3)' }}
                >
                  {exporting ? 'Exporting...' : t?.detail?.export}
                </Button>
              </PermissionGate>
            </>
          }
        />

        {/* Tab Nav + Content */}
        <Box
          ref={printRef}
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
