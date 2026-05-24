'use client'

import { useState, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import {
  Box, Typography, IconButton, Tabs, Tab, Divider, Paper
} from '@mui/material'
import { ArrowLeft, DoorOpen } from 'lucide-react'

import { PermitDetailProvider } from './PermitDetailContext'
import PermitOverviewContent from './PermitOverviewContent'
import PermitStatusBadge from '../components/PermitStatusBadge'
import WorkflowActions from '../components/WorkflowActions'
import PermitTimeline from '../components/PermitTimeline'

import type { ConfinedSpacePermitDetailType } from '@/services/operations-safety-services/confinedSpace'
import { useConfinedSpaceTranslations } from '@/hooks/useConfinedSpaceTranslations'

interface Props {
  initialPermit: ConfinedSpacePermitDetailType | undefined
  ssrUsers?: Array<{ id: string; fullName: string; fullNameAr: string }>
  ssrDepartments?: Array<{ id: string; name: string; nameAr: string }>
}

const TABS = [
  { key: 'overview', icon: 'ri-file-info-line', defaultLabel: 'Overview' },
  { key: 'workers', icon: 'ri-team-line', defaultLabel: 'Workers' },
  { key: 'gasReadings', icon: 'ri-cloud-line', defaultLabel: 'Gas Readings' },
  { key: 'timeline', icon: 'ri-history-line', defaultLabel: 'Timeline' },
] as const

const PermitDetail = ({ initialPermit }: Props) => {
  const { lang } = useParams()
  const isAr = (Array.isArray(lang) ? lang[0] : lang) === 'ar'
  const router = useRouter()
  const t = useConfinedSpaceTranslations()

  const [permitData, setPermitData] = useState<ConfinedSpacePermitDetailType | null>(initialPermit ?? null)
  const [activeTab, setActiveTab] = useState(0)

  const refreshPermit = useCallback(() => {
    router.refresh()
  }, [router])

  const handleWorkflowAction = useCallback((action: string) => {
    // Delegated from WorkflowActions — implement per-action logic as needed
  }, [])

  if (!initialPermit) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          py: 12,
          gap: 2
        }}
      >
        <DoorOpen size={64} style={{ opacity: 0.4 }} />
        <Typography variant='h6' color='text.secondary'>
          {t?.detail?.notFound ?? 'Permit not found'}
        </Typography>
      </Box>
    )
  }

  return (
    <PermitDetailProvider permit={permitData} refreshPermit={refreshPermit}>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {/* Header */}
        <Paper sx={{ p: 3, borderRadius: '12px', border: '1px solid', borderColor: 'divider' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <IconButton
              onClick={() => router.back()}
              sx={{ bgcolor: 'action.hover', '&:hover': { bgcolor: 'action.selected' } }}
            >
              <ArrowLeft size={20} />
            </IconButton>
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: '50%',
                bgcolor: 'warning.main',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0
              }}
            >
              <DoorOpen size={24} color='white' />
            </Box>
            <Box>
              <Typography variant='h5' fontWeight={700}>
                {permitData.permitNumber}
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                <Typography variant='body2' color='text.secondary'>
                  {permitData.templateName}
                </Typography>
                <PermitStatusBadge status={permitData.status} statusName={permitData.statusName} size='small' />
              </Box>
            </Box>
          </Box>
        </Paper>

        {/* Workflow Actions */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <WorkflowActions permit={permitData} onAction={handleWorkflowAction} />
        </Box>

        {/* Tabs */}
        <Paper sx={{ borderRadius: '12px', border: '1px solid', borderColor: 'divider' }}>
          <Tabs
            value={activeTab}
            onChange={(_, v) => setActiveTab(v)}
            variant='scrollable'
            scrollButtons='auto'
            sx={{
              borderBottom: 1,
              borderColor: 'divider',
              '& .MuiTab-root': {
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '0.85rem',
                py: 1.5,
                px: 3
              }
            }}
            TabIndicatorProps={{ sx: { bgcolor: 'warning.main' } }}
          >
            {TABS.map((tab, idx) => (
              <Tab
                key={tab.key}
                icon={<i className={tab.icon} />}
                iconPosition='start'
                label={(t?.detail?.tabs as Record<string, string> | undefined)?.[tab.key] ?? tab.defaultLabel}
                value={idx}
              />
            ))}
          </Tabs>

          <Divider />

          <Box sx={{ p: 3 }}>
            {activeTab === 0 && <PermitOverviewContent />}
            {activeTab === 1 && <div>Workers Tab</div>}
            {activeTab === 2 && <div>Gas Readings Tab</div>}
            {activeTab === 3 && permitData && (
              <PermitTimeline permitData={permitData} isAr={isAr} t={t} />
            )}
          </Box>
        </Paper>
      </Box>
    </PermitDetailProvider>
  )
}

export default PermitDetail
