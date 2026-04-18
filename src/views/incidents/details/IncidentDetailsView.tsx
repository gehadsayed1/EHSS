'use client'

import { useEffect, useState, useMemo } from 'react'

import { useParams } from 'next/navigation'

import { CircularProgress, Box, Typography, Tabs, Tab, Button, IconButton, Breadcrumbs, Chip, Link as MuiLink , Tooltip, Menu, MenuItem, ListItemIcon } from '@mui/material'

import Link from '@/components/Link'

import { getIncidentById, exportIncidentReport, type ExportFormat } from '@/services/incident'
import { toast } from 'react-hot-toast'
import type { IncidentDetails } from '@/types/incidents'

import OverviewSection from './components/OverviewSection'
import InjuriesSection from './components/InjuriesSection'
import CausesSection from './components/CausesSection'
import SiteInfoSection from './components/SiteInfoSection'
import WitnessesSection from './components/WitnessesSection'





// Force TS refresh

import { useDictionary } from '@/contexts/DictionaryContext'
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

  const [incident, setIncident] = useState<IncidentDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [activeTab, setActiveTab] = useState(0)
  const [assignModalOpen, setAssignModalOpen] = useState(false)
  const [closeModalOpen, setCloseModalOpen] = useState(false)
  const investigationsData = useMemo(() => incident?.investigations || [], [incident?.investigations])

  const [exporting, setExporting] = useState(false)
  const [exportAnchorEl, setExportAnchorEl] = useState<null | HTMLElement>(null)
  const isExportMenuOpen = Boolean(exportAnchorEl)

  const handleExportClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setExportAnchorEl(event.currentTarget)
  }

  const handleExportClose = () => {
    setExportAnchorEl(null)
  }

  const handleExport = async (format: ExportFormat) => {
    if (!incident) return
    handleExportClose()
    setExporting(true)

    try {
      await exportIncidentReport(incident.id, incident.incidentNumber, format)
      toast.success((dictionary['shared'] as any)?.ReportExportedSuccess || 'Report exported successfully')
    } catch (err) {
      toast.error((dictionary['shared'] as any)?.ReportExportedError || 'Failed to export report')
    } finally {
      setExporting(false)
    }
  }

  const handlePrint = () => {
    window.print()
  }

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue)
  }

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
        <Typography color='error' variant='h6'>{error || 'Incident not found'}</Typography>
      </Box>
    )
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {/* Header with Breadcrumbs & Actions */}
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
              {dictionary['navigation']?.incidentsAndInvestigation || (locale === 'ar' ? 'البلاغات والتحقيق' : 'Incidents')}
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
              id="export-button"
              aria-controls={isExportMenuOpen ? 'export-menu' : undefined}
              aria-haspopup="true"
              aria-expanded={isExportMenuOpen ? 'true' : undefined}
              startIcon={exporting ? <CircularProgress size={16} color='inherit' /> : <i className='ri-share-forward-line' />}
              onClick={handleExportClick}
              disabled={exporting}
              sx={{ borderRadius: 1, boxShadow: '0 4px 12px rgba(var(--mui-palette-primary-mainChannel) / 0.3)' }}
            >
              {exporting ? ((dictionary['shared'] as any)?.Exporting || 'Exporting...') : ((dictionary['shared'] as any)?.Export || (locale === 'ar' ? 'تصدير' : 'Export'))}
            </Button>
            <Menu
              id="export-menu"
              anchorEl={exportAnchorEl}
              open={isExportMenuOpen}
              onClose={handleExportClose}
              MenuListProps={{
                'aria-labelledby': 'export-button',
              }}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'right',
              }}
              transformOrigin={{
                vertical: 'top',
                horizontal: 'right',
              }}
            >
              <MenuItem onClick={() => handleExport('pdf')}>
                <ListItemIcon>
                  <i className="ri-file-pdf-line" style={{ fontSize: 20 }} />
                </ListItemIcon>
                {(dictionary['shared'] as any)?.ExportPDF || 'Export as PDF'}
              </MenuItem>
              <MenuItem onClick={() => handleExport('word')}>
                <ListItemIcon>
                  <i className="ri-file-word-line" style={{ fontSize: 20 }} />
                </ListItemIcon>
                {(dictionary['shared'] as any)?.ExportWord || 'Export as Word'}
              </MenuItem>
              <MenuItem onClick={() => handleExport('report')}>
                <ListItemIcon>
                  <i className="ri-file-list-3-line" style={{ fontSize: 20 }} />
                </ListItemIcon>
                {(dictionary['shared'] as any)?.FullReport || 'Full Incident Report'}
              </MenuItem>
            </Menu>

            {incident.statusName !== 'مغلق' && incident.statusName !== 'Closed' && (
              <Tooltip title={
                incident.requiresInvestigation && incident.investigations?.some(inv => !['مكتمل', 'مغلق', 'Completed', 'Closed'].includes(inv.statusName))
                ? (dictionary['shared'] as any)?.InvestigationPendingWarning || 'Investigation pending'
                : ''
              }>
                <span>
                  <Button
                    variant='contained'
                    color='error'
                    startIcon={<i className='ri-lock-password-line' />}
                    sx={{ borderRadius: 1 }}
                    onClick={() => setCloseModalOpen(true)}
                    disabled={incident.requiresInvestigation && incident.investigations?.some(inv => !['مكتمل', 'مغلق', 'Completed', 'Closed'].includes(inv.statusName))}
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
            variant="scrollable"
            scrollButtons="auto"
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
            <Tab
              icon={<i className='ri-file-info-line' style={{ fontSize: 20 }} />}
              iconPosition="start"
              label={(dictionary['shared'] as any)?.Overview || 'Overview'}
            />
            <Tab
              icon={<i className='ri-pulse-fill' style={{ fontSize: 20 }} />}
              iconPosition="start"
              label={(dictionary['navigation'] as any)?.injuries || 'Injuries'}
            />
            <Tab
              icon={<i className='ri-shield-star-line' style={{ fontSize: 20 }} />}
              iconPosition="start"
              label={(dictionary['shared'] as any)?.Causes || 'Causes'}
            />
            <Tab
              icon={<i className='ri-group-line' style={{ fontSize: 20 }} />}
              iconPosition="start"
              label={(dictionary['navigation'] as any)?.witnesses || 'Witnesses'}
            />
            <Tab
              icon={<i className='ri-map-pin-line' style={{ fontSize: 20 }} />}
              iconPosition="start"
              label={(dictionary['shared'] as any)?.SiteInfo || 'Site Info'}
            />
            <Tab
              icon={<i className='ri-scales-3-line' style={{ fontSize: 20 }} />}
              iconPosition="start"
              label={(dictionary['shared'] as any)?.Decision || 'Decision'}
            />
            {incident.requiresInvestigation && (
              <Tab
                icon={<i className='ri-search-eye-line' style={{ fontSize: 20 }} />}
                iconPosition="start"
                label={(dictionary['navigation'] as any)?.investigations || 'Investigations'}
              />
            )}
            <Tab
                icon={<i className='ri-checkbox-circle-line' style={{ fontSize: 20 }} />}
                iconPosition="start"
                label={(dictionary['shared'] as any)?.CorrectiveActions || 'Corrective Actions'}
              />
          </Tabs>
        </Box>

        <Box sx={{ p: 4 }}>
          {activeTab === 0 && (
            <OverviewSection
              incident={incident}
              locale={locale as string}
              dictionary={dictionary}
              onAssignClick={() => setAssignModalOpen(true)}
            />
          )}
          {activeTab === 1 && <InjuriesSection incidentId={incident.id} />}
          {activeTab === 2 && <CausesSection incident={incident} />}
          {activeTab === 3 && <WitnessesSection incidentId={incident.id} />}
          {activeTab === 4 && <SiteInfoSection incident={incident} dictionary={dictionary} />}
          {activeTab === 5 && <DecisionSection incident={incident} onSuccess={() => fetchIncident(false)} />}
          {activeTab === 6 && incident.requiresInvestigation && (
            <InvestigationsSection
              incidentId={incident.id}
              investigations={investigationsData}
              dictionary={dictionary}
              locale={locale as string}
              onSuccess={() => fetchIncident(false)}
            />
          )}

          {activeTab === (incident.requiresInvestigation ? 7 : 6) && (
            <CorrectiveActionsSection
              incidentId={incident.id}
              investigationTaskId={investigationsData?.[0]?.id || ''}
              locale={locale as string}
            />
          )}
        </Box>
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
    </Box>
  )
}

export default IncidentDetailsView
