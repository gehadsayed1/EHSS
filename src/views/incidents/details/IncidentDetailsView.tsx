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
import { getIncidentReportData, getIncidentAttachmentsPaged } from '@/services/incident/core'
import type { IncidentDetails } from '@/types/incidents'
import type { IncidentReportData } from '@/types/incidents/report'
import { exportToPdf } from '@/utils/exportToPdf'
import {
  incidentDetailOverviewColumns,
  incidentInjuryExportColumns,
  incidentWitnessExportColumns,
  incidentInvestigationExportColumns,
  incidentAttachmentExportColumns,
  correctiveActionExportColumns
} from '@/utils/exportColumns'
import IncidentReportTemplate from '@/components/reports/IncidentReportTemplate'

import OverviewSection from './components/OverviewSection'
import InjuriesSection from './components/InjuriesSection'
import CausesSection from './components/CausesSection'
import SiteInfoSection from './components/SiteInfoSection'
import WitnessesSection from './components/WitnessesSection'
import GeneralAttachmentsSection from './components/GeneralAttachmentsSection'

// Force TS refresh

import ExportButton from '@/components/shared/ExportButton'
import { useDictionary } from '@/contexts/DictionaryContext'
import { useAppPermission } from '@/hooks/usePermissions'

import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import InvestigationsSection from './components/InvestigationsSection'
import AssignOfficerModal from '@/components/ssmsComponents/incidents/AssignOfficerModal'
import DecisionSection from './components/DecisionSection'
import CorrectiveActionsSection from './components/CorrectiveActionsSection'
import IncidentCorrectiveActionsTab from './components/IncidentCorrectiveActionsTab'
import CloseIncidentModal from '@/components/ssmsComponents/incidents/CloseIncidentModal'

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

  const [exportingStates, setExportingStates] = useState<{ [key: string]: boolean }>({})
  const [activeExportSection, setActiveExportSection] = useState<string | null>(null)
  const [reportData, setReportData] = useState<IncidentReportData | null>(null)

  // Modal states
  const [assignModalOpen, setAssignModalOpen] = useState(false)
  const [closeModalOpen, setCloseModalOpen] = useState(false)

  const searchParams = useSearchParams()
  const [activeTab, setActiveTab] = useState(0)

  // Export handlers
  const handleExport = async (format: ExportFormat, section?: string) => {
    if (!incident) return

    const exportKey = section || 'global'

    setExportingStates(prev => ({ ...prev, [exportKey]: true }))
    setActiveExportSection(section || 'all')

    try {
      if (format === 'pdf' || format === 'report') {
        const fullData = await getIncidentReportData(incident.id)

        // Merge current incident details with report data to ensure UI data is captured
        const mergedData: IncidentReportData = {
          ...fullData,
          incident: { ...incident, ...(fullData.incident || {}) },
          witnesses: fullData.witnesses?.length > 0 ? fullData.witnesses : (incident as any).witnesses || [],
          injuries: fullData.injuries?.length > 0 ? fullData.injuries : (incident as any).injuries || [],
          correctiveActions: fullData.correctiveActions?.length > 0 ? fullData.correctiveActions : (incident as any).correctiveActions || []
        }

        setReportData(mergedData)

        setTimeout(async () => {
          const element = document.getElementById('incident-report-root')

          if (element) {
            await exportToPdf(element, {
              fileName: `incident-${incident.incidentNumber}${section ? `-${section}` : ''}.pdf`
            })
            toast.success((dictionary['shared'] as any)?.ExportSuccess || 'Exported successfully')
          }

          setReportData(null)
          setActiveExportSection(null) // Ensure this is null so the next one triggers a change
          setExportingStates(prev => ({ ...prev, [exportKey]: false }))
        }, 1500)
      } else {
        await exportIncidentReport(incident.id, incident.incidentNumber, format)
        toast.success((dictionary['shared'] as any)?.ExportSuccess || 'Exported successfully')
        setExportingStates(prev => ({ ...prev, [exportKey]: false }))
      }
    } catch (error) {
      console.error('Export failed:', error)
      toast.error((dictionary['shared'] as any)?.ExportError || 'Export failed')
      setExportingStates(prev => ({ ...prev, [exportKey]: false }))
      setActiveExportSection(null)
    }
  }

  const handleExportPdf = useCallback(() => handleExport('pdf'), [incident, dictionary])
  const handleSectionExport = useCallback((section: string) => handleExport('pdf', section), [incident, dictionary])

  const fetchIncidentExport = async () => {
    if (!incident) return []
    const rows: any[] = []

    // Overview
    rows.push({
      _section: 'Overview',
      incidentNumber: incident.incidentNumber,
      typeName: incident.typeName,
      statusName: incident.statusName,
      incidentDateTime: incident.incidentDateTime,
      location: incident.location,
      locationAr: incident.locationAr,
      description: incident.description,
      descriptionAr: incident.descriptionAr,
      reportedByName: incident.reportedByName,
      directOfficerName: incident.directOfficerName,
      financialLoss: incident.financialLoss,
      requiresInvestigation: incident.requiresInvestigation
    })

    // Injuries
    ;(incident.injuries ?? []).forEach((i: any) => {
      rows.push({ _section: 'Injuries', ...i })
    })

    // Investigations
    ;(incident.investigations ?? []).forEach((inv: any) => {
      rows.push({ _section: 'Investigations', ...inv })
    })

    // Witnesses
    try {
      const witnessResult = await getWitnesses(incident.id, 1, 1000)
      ;(witnessResult.items ?? []).forEach((w: any) => {
        rows.push({ _section: 'Witnesses', ...w })
      })
    } catch { /* ignore */ }

    // Corrective Actions
    try {
      const correctiveActions = await getIncidentCorrectiveActions(incident.id)
      ;(correctiveActions ?? []).forEach((ca: any) => {
        rows.push({ _section: 'Corrective Actions', ...ca })
      })
    } catch { /* ignore */ }

    // Attachments
    try {
      const attachmentResult = await getIncidentAttachmentsPaged({ incidentId: incident.id, page: 1, pageSize: 100 })
      ;((attachmentResult as any)?.items ?? []).forEach((att: any) => {
        rows.push({ _section: 'Attachments', ...att })
      })
    } catch { /* ignore */ }

    return rows
  }

  const incidentDetailExportColumns = [
    ...incidentDetailOverviewColumns,
    ...incidentInjuryExportColumns,
    ...incidentWitnessExportColumns,
    ...incidentInvestigationExportColumns,
    ...correctiveActionExportColumns,
    ...incidentAttachmentExportColumns
  ]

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
  }, [incident, dictionary, locale, hasPermission, userPermissionsArray, exportingStates, handleExportPdf, handleSectionExport])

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
            <ExportButton
              fetcher={fetchIncidentExport}
              columns={incidentDetailExportColumns}
              filename={`incident-${incident.incidentNumber}-details`}
              sheetName='Incident Details'
              title={`Incident ${incident.incidentNumber} - Full Details`}
              langValue={locale as string}
              buttonLabel={shared.ExportExcel || 'Export Excel'}
            />
            <Button
              variant='contained'
              id='export-button-main'
              startIcon={
                exportingStates['global'] ? <CircularProgress size={16} color='inherit' /> : <i className='ri-download-2-line' />
              }
              onClick={() => handleExport('report')}
              disabled={exportingStates['global']}
              sx={{ 
                borderRadius: 1, 
                px: 6,
                fontWeight: 700,
                boxShadow: '0 4px 12px rgba(var(--mui-palette-primary-mainChannel) / 0.3)' 
              }}
            >
              {exportingStates['global']
                ? (dictionary['shared'] as any)?.Exporting || 'Exporting...'
                : shared.FullReport || 'Export Full Report (PDF)'}
            </Button>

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

      <AssignOfficerModal
        open={assignModalOpen}
        setOpen={setAssignModalOpen}
        incidentId={incident.id}
        incidentNumber={incident.incidentNumber}
        onSuccess={() => fetchIncident(false)}
      />

      <CloseIncidentModal
        open={closeModalOpen}
        setOpen={setCloseModalOpen}
        incidentId={incident.id}
        incidentNumber={incident.incidentNumber}
        onSuccess={() => fetchIncident(true)}
      />

      {/* Hidden Container for PDF Capture */}
      {reportData &&
        createPortal(
          <Box id="export-portal-container" sx={{ 
            position: 'absolute', 
            top: 0, 
            left: '-10000px', 
            width: '210mm', 
            zIndex: -1, 
            bgcolor: '#ffffff',
            pointerEvents: 'none'
          }}>
            <IncidentReportTemplate 
              data={reportData} 
              locale={locale as string} 
              exportSection={activeExportSection || 'all'} 
            />
          </Box>,
          document.body
        )}
    </Box>
  )
}

export default IncidentDetailsView
