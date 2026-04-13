'use client'

import React from 'react'

import {
  Drawer,
  Box,
  Typography,
  IconButton,
  Divider,
  Grid,
  Chip,
  Paper
} from '@mui/material'

import type { InvestigationDetails, RootCauseAnalysis } from '@/types/incidents'
import { useDictionary } from '@/contexts/DictionaryContext'
import IncidentCrudSection from '@/components/ssmsComponents/IncidentCrudSection'
import { useRootCauses } from '@/hooks/useRootCauses'
import {
  addInvestigationRootCause,
  deleteInvestigationRootCause
} from '@/services/incident'

type Props = {
  open: boolean
  onClose: () => void
  investigation: InvestigationDetails | null
  locale: string
}

const InvestigationDetailsDrawer = ({ open, onClose, investigation, locale }: Props) => {
  const dictionary = useDictionary()
  const shared = (dictionary['shared'] as any) || {}

  if (!investigation) return null

  const rcaColumns = [
    {
      header: locale === 'ar' ? 'السبب الجذري' : 'Root Cause',
      render: (item: RootCauseAnalysis) => (
        <Typography variant='body2' fontWeight={600}>
          {locale === 'ar' ? item.rootCauseAr || item.rootCause : item.rootCause}
        </Typography>
      )
    },
    {
      header: locale === 'ar' ? 'المتسبب' : 'Actual Causer',
      render: (item: RootCauseAnalysis) => (locale === 'ar' ? item.actualCauserAr || item.actualCauser : item.actualCauser)
    },
    {
      header: locale === 'ar' ? 'المسؤول' : 'Responsible',
      render: (item: RootCauseAnalysis) => item.responsiblePartyId || '-'
    }
  ]

  const rcaFields = [
    { name: 'rootCause', label: locale === 'ar' ? 'السبب الجذري (EN)' : 'Root Cause (EN)', type: 'text', gridCols: 2 },
    { name: 'rootCauseAr', label: locale === 'ar' ? 'السبب الجذري' : 'Root Cause (AR)', type: 'text', gridCols: 2 },
    { name: 'actualCauser', label: locale === 'ar' ? 'المتسبب (EN)' : 'Actual Causer (EN)', type: 'text' },
    { name: 'actualCauserAr', label: locale === 'ar' ? 'المتسبب' : 'Actual Causer (AR)', type: 'text' },
    {
      name: 'category',
      label: locale === 'ar' ? 'الفئة' : 'Category',
      type: 'select',
      options: [
        { value: 1, label: 'Unsafe Act' },
        { value: 2, label: 'Unsafe Condition' },
        { value: 3, label: 'Management System Failure' }
      ]
    },
    { name: 'responsiblePartyId', label: locale === 'ar' ? 'المسؤول' : 'Responsible Party', type: 'text' },
    { name: 'preventionRequirement', label: locale === 'ar' ? 'متطلبات الوقاية (EN)' : 'Prevention Requirement (EN)', type: 'textarea', gridCols: 2 },
    { name: 'preventionRequirementAr', label: locale === 'ar' ? 'متطلبات الوقاية' : 'Prevention Requirement (AR)', type: 'textarea', gridCols: 2 }
  ]

  return (
    <Drawer
      anchor='right'
      open={open}
      onClose={onClose}
      PaperProps={{ sx: { width: { xs: '100%', sm: 600, md: 800 }, p: 0 } }}
    >
      <Box sx={{ p: 6, display: 'flex', flexDirection: 'column', height: '100%' }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 6 }}>
          <Box>
            <Typography variant='h5' fontWeight={700}>
              {locale === 'ar' ? 'تفاصيل التحقيق' : 'Investigation Details'}
            </Typography>
            <Typography variant='body2' color='text.disabled'>
              {investigation.taskNumber}
            </Typography>
          </Box>
          <IconButton onClick={onClose} size='small'>
            <i className='ri-close-line' />
          </IconButton>
        </Box>

        {/* Basic Info */}
        <Paper variant='outlined' sx={{ p: 4, mb: 8, bgcolor: 'action.hover', borderStyle: 'dashed' }}>
          <Grid container spacing={4}>
            <Grid item xs={12} sm={6} {...({} as any)}>
              <Typography variant='caption' color='text.disabled' sx={{ textTransform: 'uppercase', fontWeight: 700 }}>
                {shared.Title || 'Title'}
              </Typography>
              <Typography variant='body2' fontWeight={600}>
                {locale === 'ar' ? investigation.titleAr || investigation.title : investigation.title}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6} {...({} as any)}>
              <Typography variant='caption' color='text.disabled' sx={{ textTransform: 'uppercase', fontWeight: 700 }}>
                {shared.Location || 'Location'}
              </Typography>
              <Typography variant='body2' fontWeight={600}>
                {locale === 'ar' ? investigation.locationAr || investigation.location : investigation.location}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6} {...({} as any)}>
              <Typography variant='caption' color='text.disabled' sx={{ textTransform: 'uppercase', fontWeight: 700 }}>
                {shared.Investigator || 'Investigator'}
              </Typography>
              <Typography variant='body2' fontWeight={600}>
                {investigation.investigatorName || '-'}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6} {...({} as any)}>
              <Typography variant='caption' color='text.disabled' sx={{ textTransform: 'uppercase', fontWeight: 700 }}>
                {shared.Status || 'Status'}
              </Typography>
              <Box sx={{ mt: 0.5 }}>
                <Chip
                  label={investigation.statusName}
                  size='small'
                  sx={{ fontWeight: 700, bgcolor: 'background.paper', border: '1px solid', borderColor: 'divider' }}
                />
              </Box>
            </Grid>
          </Grid>
        </Paper>

        <Divider sx={{ mb: 8 }} />

        {/* RCA Section */}
        <Box sx={{ flex: 1, overflow: 'auto' }}>
          <IncidentCrudSection<RootCauseAnalysis & { id: string }, RootCauseAnalysis>
            incidentId={investigation.taskNumber}
            title={locale === 'ar' ? 'تحليل الأسباب الجذرية' : 'Root Cause Analysis'}
            icon='ri-focus-3-line'
            iconBgColor='primary.lighter'
            iconColor='primary.main'
            addLabel={locale === 'ar' ? 'إضافة تحليل' : 'Add Analysis'}
            entityLabel={locale === 'ar' ? 'تحليل' : 'RCA Entry'}
            columns={rcaColumns as any}
            formSchema={{} as any} // Should define a schema
            defaultFormValues={{
              rootCause: '',
              rootCauseAr: '',
              actualCauser: '',
              actualCauserAr: '',
              category: 1,
              preventionRequirement: '',
              preventionRequirementAr: '',
              responsiblePartyId: ''
            } as any}
            fields={rcaFields as any}
            useData={useRootCauses as any}
            createService={addInvestigationRootCause as any}
            updateService={async () => {}} // Not implemented
            deleteService={deleteInvestigationRootCause}
            getItemName={item => item.rootCause}
            mapItemToFormValues={item => item}
          />
        </Box>
      </Box>
    </Drawer>
  )
}

export default InvestigationDetailsDrawer
