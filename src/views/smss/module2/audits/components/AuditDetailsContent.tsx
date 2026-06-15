'use client'

import React, { useState } from 'react'

import { useParams, useSearchParams } from 'next/navigation'

import { Box, Card, CardContent, Tab, alpha, useTheme } from '@mui/material'
import { TabContext, TabList, TabPanel } from '@mui/lab'
import { Info, AlertTriangle, Activity, FileText } from 'lucide-react'

import { useAuditTranslations } from '@/hooks/useAuditTranslations'
import AuditOverview from './AuditOverview'
import AuditFindingsTab from './AuditFindingsTab'
import AuditTimelineTab from './AuditTimelineTab'
import AuditAttachmentsTab from './AuditAttachmentsTab'

const AuditDetailsContent = () => {
  const searchParams = useSearchParams()
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') ?? 'overview')
  const { lang } = useParams()
  const isAr = lang === 'ar'
  const theme = useTheme()
  const t = useAuditTranslations()
  const rf = (t as { runtimeFindings?: Record<string, string> })?.runtimeFindings || {}

  const handleTabChange = (event: React.SyntheticEvent, newValue: string) => {
    setActiveTab(newValue)
  }

  return (
    <Box sx={{ mt: 6 }}>
      <TabContext value={activeTab}>
        <Box sx={{ 
          mb: 4, 
          borderBottom: 1, 
          borderColor: 'divider',
          '& .MuiTabs-indicator': {
            height: 3,
            borderRadius: '3px 3px 0 0'
          }
        }}>
          <TabList 
            onChange={handleTabChange} 
            aria-label='audit details tabs'
            variant='scrollable'
            scrollButtons='auto'
            sx={{
              '& .MuiTab-root': {
                minHeight: 64,
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '0.95rem',
                color: 'text.secondary',
                '&.Mui-selected': {
                  color: 'primary.main'
                }
              }
            }}
          >
            <Tab 
              icon={<Info size={20} />} 
              iconPosition='start' 
              label={isAr ? 'نظرة عامة' : 'Overview'} 
              value='overview' 
            />
            <Tab 
              icon={<AlertTriangle size={20} />} 
              iconPosition='start' 
              label={rf.tab || (isAr ? 'ملاحظات التدقيق' : 'Audit Findings')}
              value='findings' 
            />
            <Tab 
              icon={<FileText size={20} />} 
              iconPosition='start' 
              label={isAr ? 'المرفقات' : 'Attachments'} 
              value='attachments' 
            />
            <Tab 
              icon={<Activity size={20} />} 
              iconPosition='start' 
              label={isAr ? 'سجل النشاط' : 'Timeline'} 
              value='timeline' 
            />
          </TabList>
        </Box>

        <TabPanel value='overview' sx={{ p: 0 }}>
          <Card sx={{ borderRadius: '16px', border: '1px solid', borderColor: 'divider', boxShadow: 'none' }}>
            <CardContent sx={{ p: 4 }}>
              <AuditOverview />
            </CardContent>
          </Card>
        </TabPanel>

        <TabPanel value='findings' sx={{ p: 0 }}>
          <Card sx={{ borderRadius: '16px', border: '1px solid', borderColor: 'divider', boxShadow: 'none' }}>
            <CardContent sx={{ p: 4 }}>
              <AuditFindingsTab />
            </CardContent>
          </Card>
        </TabPanel>

        <TabPanel value='attachments' sx={{ p: 0 }}>
          <Card sx={{ borderRadius: '16px', border: '1px solid', borderColor: 'divider', boxShadow: 'none' }}>
            <CardContent sx={{ p: 4 }}>
              <AuditAttachmentsTab />
            </CardContent>
          </Card>
        </TabPanel>

        <TabPanel value='timeline' sx={{ p: 0 }}>
          <Card sx={{ borderRadius: '16px', border: '1px solid', borderColor: 'divider', boxShadow: 'none' }}>
            <CardContent sx={{ p: 4 }}>
              <AuditTimelineTab />
            </CardContent>
          </Card>
        </TabPanel>
      </TabContext>
    </Box>
  )
}

export default AuditDetailsContent
