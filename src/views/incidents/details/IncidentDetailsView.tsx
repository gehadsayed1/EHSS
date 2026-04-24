'use client'

import { useEffect, useState, useMemo, useCallback } from 'react'

import { useParams } from 'next/navigation'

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
  Link as MuiLink,
  Tooltip,
  Menu,
  MenuItem,
  ListItemIcon
} from '@mui/material'

import { toast } from 'react-hot-toast'

import { createPortal } from 'react-dom'

import Link from '@/components/Link'

import { getIncidentById, exportIncidentReport, type ExportFormat } from '@/services/incident'
import { getIncidentReportData } from '@/services/incident/core'
import type { IncidentDetails } from '@/types/incidents'
import type { IncidentReportData } from '@/types/incidents/report'
import { exportToPdf } from '@/utils/exportToPdf'
import IncidentReportTemplate from '@/components/reports/IncidentReportTemplate'

import OverviewSection from './components/OverviewSection'
import InjuriesSection from './components/InjuriesSection'
import CausesSection from './components/CausesSection'
import SiteInfoSection from './components/SiteInfoSection'
import WitnessesSection from './components/WitnessesSection'
import GeneralAttachmentsSection from './components/GeneralAttachmentsSection'

// Force TS refresh

import { useDictionary } from '@/contexts/DictionaryContext'
import { useAppPermission } from '@/hooks/usePermissions'
import InvestigationsSection from './components/InvestigationsSection'
import AssignOfficerModal from '@/components/ssmsComponents/incidents/AssignOfficerModal'
import DecisionSection from './components/DecisionSection'
import CorrectiveActionsSection from './components/CorrectiveActionsSection'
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

  const [exportAnchorEl, setExportAnchorEl] = useState<null | HTMLElement>(null)
  const [exportingStates, setExportingStates] = useState<{ [key: string]: boolean }>({})
  const [activeExportSection, setActiveExportSection] = useState<string | null>(null)
  const [reportData, setReportData] = useState<IncidentReportData | null>(null)
  const isExportMenuOpen = Boolean(exportAnchorEl)

  // Modal states
  const [assignModalOpen, setAssignModalOpen] = useState(false)
  const [closeModalOpen, setCloseModalOpen] = useState(false)

  const [activeTab, setActiveTab] = useState(0)

  // Export handlers
  const handleExportClick = (event: React.MouseEvent<HTMLElement>) => {
    setExportAnchorEl(event.currentTarget)
  }

  const handleExportClose = () => {
    setExportAnchorEl(null)
  }

  const handleExport = async (format: ExportFormat, section?: string) => {
    if (!incident) return

    const exportKey = section || 'global'

    setExportAnchorEl(null)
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
    if (hasPermission('Incidents.View')) {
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

    if (hasPermission('RootCauseAnalysis.View')) {
      tabs.push({
        id: 'causes',
        icon: 'ri-shield-star-line',
        label: (dictionary['shared'] as any)?.Causes || 'Causes',
        component: <CausesSection incident={incident} onExport={() => handleSectionExport('causes')} exporting={exportingStates['causes']} onSuccess={() => fetchIncident(false)} />
      })
    }

    if (hasPermission('Incidents.Approve')) {
      tabs.push({
        id: 'decision',
        icon: 'ri-scales-3-line',
        label: (dictionary['shared'] as any)?.Decision || 'Decision',
        component: <DecisionSection incident={incident} onSuccess={() => fetchIncident(false)} />
      })
    }

    if (incident.requiresInvestigation && hasPermission('Investigations.View')) {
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

    if (hasPermission('CorrectiveActions.View')) {
      tabs.push({
        id: 'corrective-actions',
        icon: 'ri-checkbox-circle-line',
        label: (dictionary['shared'] as any)?.CorrectiveActions || 'Corrective Actions',
        component: (
          <CorrectiveActionsSection
            incidentId={incident.id}
            investigationTaskId={incident.investigations?.[0]?.id || ''}
            locale={locale as string}
            onExport={() => handleSectionExport('corrective-actions')}
            exporting={exportingStates['corrective-actions']}
          />
        )
      })
    }

    if (hasPermission('Incidents.View')) {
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
    if (activeTab >= availableTabs.length && availableTabs.length > 0) {
      setActiveTab(0)
    }
  }, [availableTabs, activeTab])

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
          {error || 'Incident not found'}
        </Typography>
      </Box>
    )
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {/* Header with Breadcrumbs & Actions */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant='caption' sx={{ opacity: 0.5 }}>
          DEBUG: Tabs={availableTabs.length} | Incident={incident ? 'YES' : 'NO'} | Perms={userPermissionsArray?.size || 0}
        </Typography>
      </Box>
      <Box>
        {!inModal && (
          <Breadcrumbs aria-label='breadcrumb' sx={{ mb: 2 }}>
            <MuiLink
              component={Link}
              href={`/${locale}/smss/module3/incidents-list`}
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
                (locale === 'ar' ? 'البلاغات والتحقيق' : 'Incidents')}
            </MuiLink>
            <Typography color='text.primary' sx={{ display: 'flex', alignItems: 'center', fontWeight: 500 }}>
              {incident.incidentNumber}
            </Typography>
          </Breadcrumbs>
        )}

        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            <IconButton
              onClick={() => {
                if (inModal) {
                  onClose?.()
                } else {
                  window.history.back()
                }
              }}
              sx={{ bgcolor: 'action.hover', border: '1px solid', borderColor: 'divider' }}
            >
              <i className={inModal ? 'tabler-x' : 'ri-arrow-left-line'} />
            </IconButton>
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                <Typography variant='h4' fontWeight={700} sx={{ letterSpacing: '-0.5px' }}>
                  {incident.incidentNumber}
                </Typography>
                <Chip
                  label={incident.statusName}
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
              <Typography variant='body2' color='text.secondary' sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <i className='ri-map-pin-2-line' style={{ fontSize: 14 }} />
                {locale === 'ar' && incident.locationAr ? incident.locationAr : incident.location}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant='contained'
              id='export-button'
              aria-controls={isExportMenuOpen ? 'export-menu' : undefined}
              aria-haspopup='true'
              aria-expanded={isExportMenuOpen ? 'true' : undefined}
              startIcon={
                exportingStates['global'] ? <CircularProgress size={16} color='inherit' /> : <i className='ri-share-forward-line' />
              }
              onClick={handleExportClick}
              disabled={exportingStates['global']}
              sx={{ borderRadius: 1, boxShadow: '0 4px 12px rgba(var(--mui-palette-primary-mainChannel) / 0.3)' }}
            >
              {exportingStates['global']
                ? (dictionary['shared'] as any)?.Exporting || 'Exporting...'
                : (dictionary['shared'] as any)?.Export || (locale === 'ar' ? 'تصدير' : 'Export')}
            </Button>
            <Menu
              id='export-menu'
              anchorEl={exportAnchorEl}
              open={isExportMenuOpen}
              onClose={handleExportClose}
              MenuListProps={{
                'aria-labelledby': 'export-button'
              }}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'right'
              }}
              transformOrigin={{
                vertical: 'top',
                horizontal: 'right'
              }}
            >
              <MenuItem onClick={() => handleExport('pdf')}>
                <ListItemIcon>
                  <i className='ri-file-pdf-line' style={{ fontSize: 20 }} />
                </ListItemIcon>
                {(dictionary['shared'] as any)?.ExportPDF || 'Export as PDF'}
              </MenuItem>
              <MenuItem onClick={() => handleExport('word')}>
                <ListItemIcon>
                  <i className='ri-file-word-line' style={{ fontSize: 20 }} />
                </ListItemIcon>
                {(dictionary['shared'] as any)?.ExportWord || 'Export as Word'}
              </MenuItem>
              <MenuItem onClick={() => handleExport('report')}>
                <ListItemIcon>
                  <i className='ri-file-list-3-line' style={{ fontSize: 20 }} />
                </ListItemIcon>

                {(dictionary['shared'] as any)?.FullReport || 'Full Incident Report'}
              </MenuItem>
            </Menu>

            {hasPermission('Incidents.Close') && incident.statusName !== 'مغلق' && incident.statusName !== 'Closed' && (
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
        </Box>
      </Box>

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
