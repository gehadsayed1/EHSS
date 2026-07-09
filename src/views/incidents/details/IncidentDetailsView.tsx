'use client'

import { useEffect, useState, useMemo, useCallback } from 'react'

import { useParams, useSearchParams } from 'next/navigation'

import {
  CircularProgress,
  Box,
  Typography,
  Tabs,
  Tab,
  Button,
  Breadcrumbs,
  Chip,
  Link as MuiLink,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  ListItemIcon
} from '@mui/material'

import { toast } from 'react-hot-toast'

import { createPortal } from 'react-dom'

import Link from '@/components/Link'
import { DetailPageHeader } from '@/components/detail'

import { getIncidentById, exportIncidentReport, type ExportFormat, getWitnesses, getIncidentCorrectiveActions } from '@/services/incident'
import { getIncidentAttachmentsPaged } from '@/services/incident/core'
import type { IncidentDetails } from '@/types/incidents'

import OverviewSection from './components/OverviewSection'
import InjuriesSection from './components/InjuriesSection'
import CausesSection from './components/CausesSection'
import SiteInfoSection from './components/SiteInfoSection'
import WitnessesSection from './components/WitnessesSection'
import GeneralAttachmentsSection from './components/GeneralAttachmentsSection'

import { useDictionary } from '@/contexts/DictionaryContext'
import { useAppPermission } from '@/hooks/usePermissions'
import { useDetailPrint } from '@/hooks/useDetailPrint'
import DetailPrintButton from '@/components/shared/DetailPrintButton'
import useBase64Img from '@/hooks/companyDataModule/useBase64Img'

import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import InvestigationsSection from './components/InvestigationsSection'
import AssignOfficerModal from '@/components/ssmsComponents/incidents/AssignOfficerModal'
import DecisionSection from './components/DecisionSection'
import CorrectiveActionsSection from './components/CorrectiveActionsSection'
import IncidentCorrectiveActionsTab from './components/IncidentCorrectiveActionsTab'
import CloseIncidentModal from '@/components/ssmsComponents/incidents/CloseIncidentModal'
import IncidentPrintContent from './IncidentPrintContent'

type IncidentDetailsViewProps = {
  id: string
  inModal?: boolean
  onClose?: () => void
}

const IncidentDetailsView = ({ id, inModal = false, onClose }: IncidentDetailsViewProps) => {
  const dictionary = useDictionary()
  const { lang: locale } = useParams()
  const { hasPermission, permissions: userPermissionsArray } = useAppPermission()
  
  const [incident, setIncident] = useState<IncidentDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const shared = (dictionary['shared'] as any) || {}

  const [witnesses, setWitnesses] = useState<any[]>([])
  const [correctiveActions, setCorrectiveActions] = useState<any[]>([])
  const [attachments, setAttachments] = useState<any[]>([])
  const [mounted, setMounted] = useState(false)
  const { base64: base64Logo } = useBase64Img()

  // Modal states
  const [assignModalOpen, setAssignModalOpen] = useState(false)
  const [closeModalOpen, setCloseModalOpen] = useState(false)

  const searchParams = useSearchParams()
  const [activeTab, setActiveTab] = useState(0)

  useEffect(() => { setMounted(true) }, [])

  const { printRef, isPrinting, handlePrint } = useDetailPrint({
    fileName: () => `incident-${incident?.incidentNumber || id}-${new Date().toISOString().split('T')[0]}.pdf`
  })

  const [extraDataLoading, setExtraDataLoading] = useState(true)
  const [base64Images, setBase64Images] = useState<Record<string, string>>({})

  const printReady = !!incident && !extraDataLoading

  // Load extra data + preload images for print when incident is ready
  useEffect(() => {
    if (!incident) return
    let cancelled = false
    const loadExtra = async () => {
      setExtraDataLoading(true)
      try {
        const [witnessResult, caResult, attResult] = await Promise.allSettled([
          getWitnesses(incident.id, 1, 1000),
          getIncidentCorrectiveActions(incident.id),
          getIncidentAttachmentsPaged({ incidentId: incident.id, page: 1, pageSize: 100 })
        ])
        if (cancelled) return
        const w = witnessResult.status === 'fulfilled' ? witnessResult.value.items ?? [] : []
        const ca = caResult.status === 'fulfilled' ? caResult.value ?? [] : []
        const att = attResult.status === 'fulfilled' ? (attResult.value as any)?.items ?? [] : []
        setWitnesses(w)
        setCorrectiveActions(ca)
        setAttachments(att)

        // Preload images: injury images + attachment images
        const urlsToPreload: string[] = []
        if (incident.injuries) incident.injuries.forEach(inj => { if (inj.injuryImageUrl) urlsToPreload.push(inj.injuryImageUrl) })
        att.forEach((a: any) => { if (a.fileUrl) urlsToPreload.push(a.fileUrl) })

        if (urlsToPreload.length > 0) {
          const cache: Record<string, string> = {}
          for (const url of urlsToPreload) {
            if (cancelled) break
            try {
              const resp = await fetch(url, { credentials: 'include' })
              const blob = await resp.blob()
              cache[url] = await new Promise((resolve, reject) => {
                const reader = new FileReader()
                reader.onloadend = () => resolve(reader.result as string)
                reader.onerror = reject
                reader.readAsDataURL(blob)
              })
            } catch { cache[url] = url }
          }
          if (!cancelled) setBase64Images(cache)
        }
        if (!cancelled) setExtraDataLoading(false)
      } catch {
        if (!cancelled) setExtraDataLoading(false)
      }
    }
    loadExtra()
    return () => { cancelled = true }
  }, [incident])

  const [exportingStates, setExportingStates] = useState<{ [key: string]: boolean }>({})

  const handleExport = async (format: ExportFormat, section?: string) => {
    if (!incident) return
    const exportKey = section || 'global'
    setExportingStates(prev => ({ ...prev, [exportKey]: true }))

    try {
      await exportIncidentReport(incident.id, incident.incidentNumber, format)
      toast.success((dictionary['shared'] as any)?.ExportSuccess || 'Exported successfully')
      setExportingStates(prev => ({ ...prev, [exportKey]: false }))
    } catch (error) {
      console.error('Export failed:', error)
      toast.error((dictionary['shared'] as any)?.ExportError || 'Export failed')
      setExportingStates(prev => ({ ...prev, [exportKey]: false }))
    }
  }

  const handleSectionExport = useCallback((section: string) => handleExport('report', section), [incident, dictionary])



  const availableTabs = useMemo(() => {
    if (!incident) return []

    // 1. Overview is ALWAYS visible
    const tabs: any[] = [
      {
        id: 'overview',
        icon: 'ri-file-info-line',
        label: (dictionary['shared'] as any)?.Overview || 'Overview',
        component: (
          <OverviewSection
            incident={incident}
            locale={locale as string}
            dictionary={dictionary}
            onAssignClick={() => setAssignModalOpen(true)}
            onSuccess={() => fetchIncident(false)}
          />
        )
      }
    ]

    // 2. Add other tabs conditionally
    if (hasPermission(PERMISSIONS.INCIDENTS.VIEW)) {
      tabs.push({
        id: 'injuries',
        icon: 'ri-pulse-fill',
        label: (dictionary['navigation'] as any)?.injuries || 'Injuries',
        component: <InjuriesSection incidentId={incident.id} onExport={() => handleSectionExport('injuries')} exporting={exportingStates['injuries']} />
      })
      tabs.push({
        id: 'witnesses',
        icon: 'ri-group-line',
        label: (dictionary['navigation'] as any)?.witnesses || 'Witnesses',
        component: <WitnessesSection incidentId={incident.id} onExport={() => handleSectionExport('witnesses')} exporting={exportingStates['witnesses']} />
      })
      tabs.push({
        id: 'site-info',
        icon: 'ri-map-pin-line',
        label: (dictionary['shared'] as any)?.SiteInfo || 'Site Info',
        component: <SiteInfoSection incident={incident} dictionary={dictionary} />
      })
    }

    if (hasPermission(PERMISSIONS.ROOT_CAUSE_ANALYSIS.VIEW)) {
      tabs.push({
        id: 'causes',
        icon: 'ri-shield-star-line',
        label: (dictionary['shared'] as any)?.Causes || 'Causes',
        component: <CausesSection incident={incident} onExport={() => handleSectionExport('causes')} exporting={exportingStates['causes']} onSuccess={() => fetchIncident(false)} />
      })
    }

    if (hasPermission(PERMISSIONS.INCIDENTS.APPROVE)) {
      tabs.push({
        id: 'decision',
        icon: 'ri-scales-3-line',
        label: (dictionary['shared'] as any)?.Decision || 'Decision',
        component: <DecisionSection incident={incident} onSuccess={() => fetchIncident(false)} />
      })
    }

    if (incident.requiresInvestigation && hasPermission(PERMISSIONS.INVESTIGATIONS.VIEW)) {
      tabs.push({
        id: 'investigations',
        icon: 'ri-search-eye-line',
        label: (dictionary['navigation'] as any)?.investigations || 'Investigations',
        component: (
          <InvestigationsSection
            incidentId={incident.id}
            investigations={incident.investigations || []}
            dictionary={dictionary}
            locale={locale as string}
            onExport={() => handleSectionExport('investigations')}
            exporting={exportingStates['investigations']}
            onSuccess={() => fetchIncident(false)}
          />
        )
      })
    }

    if (hasPermission(PERMISSIONS.CORRECTIVE_ACTIONS.VIEW)) {
      tabs.push({
        id: 'corrective-actions',
        icon: 'ri-checkbox-circle-line',
        label: (dictionary['shared'] as any)?.CorrectiveActions || 'Corrective Actions',
        component: (
          <IncidentCorrectiveActionsTab incidentId={incident.id} />
        )
      })
    }

    if (hasPermission(PERMISSIONS.INCIDENTS.VIEW)) {
      tabs.push({
        id: 'attachments',
        icon: 'ri-attachment-2',
        label: (dictionary['shared'] as any)?.Attachments || 'Attachments',
        component: <GeneralAttachmentsSection incidentId={incident.id} locale={locale as string} />
      })
    }

    return tabs
  }, [incident, dictionary, locale, hasPermission, userPermissionsArray, exportingStates, handleSectionExport])

  useEffect(() => {
    const tabFromUrl = searchParams.get('tab')

    if (tabFromUrl && availableTabs.length > 0) {
      const idx = availableTabs.findIndex(t => t.id === tabFromUrl)

      if (idx >= 0 && idx !== activeTab) {
        setActiveTab(idx)

        return
      }
    }

    if (activeTab >= availableTabs.length && availableTabs.length > 0) {
      setActiveTab(0)
    }
  }, [availableTabs, activeTab, searchParams])

  const fetchIncident = async (showLoading = true) => {
    try {
      if (showLoading) setLoading(true)
      const data = await getIncidentById(id)

      setIncident(data)
    } catch (err) {
      // @ts-ignore - Temporary bypass if Error key is not typed in the dictionary yet
      setError(dictionary['shared']?.Error || 'Failed to load incident details')

      console.error(err)
    } finally {
      if (showLoading) setLoading(false)
    }
  }

  useEffect(() => {
    if (id) {
      fetchIncident()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue)
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress />
      </Box>
    )
  }

  if (error || !incident) {
    return (
      <Box sx={{ p: 4, textAlign: 'center' }}>
        <Typography color='error' variant='h6'>
          {error || shared.IncidentNotFound || 'Incident not found'}
        </Typography>
      </Box>
    )
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <DetailPageHeader
        title={incident.incidentNumber}
          status={{ label: incident.statusName, color: 'primary' }}
        subtitle={
          <>
            <i className='ri-map-pin-2-line' style={{ fontSize: 14 }} />
            {locale === 'ar' && incident.locationAr ? incident.locationAr : incident.location}
          </>
        }
        breadcrumbs={
          !inModal ? (
            <Breadcrumbs aria-label='breadcrumb'>
              <MuiLink
                component={Link}
                href={`/${locale}/incidents`}
                sx={{
                  color: 'text.secondary',
                  display: 'flex',
                  alignItems: 'center',
                  textDecoration: 'none',
                  '&:hover': { color: 'primary.main' }
                }}
              >
                <i className='ri-home-8-line' style={{ marginInlineEnd: 8, fontSize: 18 }} />
                {dictionary['navigation']?.incidentsAndInvestigation ||
                  shared.IncidentsReport || 'Incidents & Investigation'}
              </MuiLink>
              <Typography color='text.primary' sx={{ display: 'flex', alignItems: 'center', fontWeight: 500 }}>
                {incident.incidentNumber}
              </Typography>
            </Breadcrumbs>
          ) : undefined
        }
        onBack={inModal ? onClose : undefined}
        actions={
          <Box sx={{ display: 'flex', gap: 2 }}>
            <DetailPrintButton
              onClick={handlePrint}
              loading={isPrinting}
              disabled={!printReady}
              label={shared.FullReport || 'Print Full Report'}
              permission={PERMISSIONS.PRINT.ANY}
            />
            {hasPermission(PERMISSIONS.INCIDENTS.CLOSE) && incident.statusName !== 'مغلق' && incident.statusName !== 'Closed' && (
              <Tooltip
                title={
                  incident.requiresInvestigation &&
                  incident.investigations?.some(
                    inv => !['مكتمل', 'مغلق', 'Completed', 'Closed'].includes(inv.statusName)
                  )
                    ? (dictionary['shared'] as any)?.InvestigationPendingWarning || 'Investigation pending'
                    : ''
                }
              >
                <span>
                  <Button
                    variant='contained'
                    color='error'
                    startIcon={<i className='ri-lock-password-line' />}
                    sx={{ borderRadius: 1 }}
                    onClick={() => setCloseModalOpen(true)}
                    disabled={
                      incident.requiresInvestigation &&
                      incident.investigations?.some(
                        inv => !['مكتمل', 'مغلق', 'Completed', 'Closed'].includes(inv.statusName)
                      )
                    }
                  >
                    {dictionary['shared']?.CloseIncident || 'Close Incident'}
                  </Button>
                </span>
              </Tooltip>
            )}
          </Box>
        }
      />

      {/* Tabs Section */}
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
            value={activeTab}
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
            {availableTabs.map((tab, index) => (
              <Tab
                key={tab.id}
                icon={<i className={tab.icon} style={{ fontSize: 20 }} />}
                iconPosition='start'
                label={tab.label}
              />
            ))}
          </Tabs>
        </Box>

        <Box sx={{ p: 4 }}>{availableTabs[activeTab]?.component}</Box>
      </Box>

      <PermissionGate permission={PERMISSIONS.INCIDENTS.ASSIGN}>
        <AssignOfficerModal
          open={assignModalOpen}
          setOpen={setAssignModalOpen}
          incidentId={incident.id}
          incidentNumber={incident.incidentNumber}
          onSuccess={() => fetchIncident(false)}
        />
      </PermissionGate>

      <CloseIncidentModal
        open={closeModalOpen}
        setOpen={setCloseModalOpen}
        incidentId={incident.id}
        incidentNumber={incident.incidentNumber}
        onSuccess={() => fetchIncident(true)}
      />

      {/* Hidden Print Content */}
      {mounted && createPortal(
        <IncidentPrintContent
          ref={printRef}
          incident={incident}
          witnesses={witnesses}
          correctiveActions={correctiveActions}
          attachments={attachments}
          isAr={locale === 'ar'}
          base64Logo={base64Logo}
          base64Images={base64Images}
        />,
        document.body
      )}
    </Box>
  )
}

export default IncidentDetailsView
