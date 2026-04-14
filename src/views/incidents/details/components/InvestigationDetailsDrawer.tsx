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
  Paper,
  Tabs,
  Tab
} from '@mui/material'

import * as v from 'valibot'

import type { InvestigationDetails, RootCauseAnalysis } from '@/types/incidents'
import { useDictionary } from '@/contexts/DictionaryContext'
import IncidentCrudSection from '@/components/ssmsComponents/incidents/IncidentCrudSection'
import InterviewSection from './InterviewSection'
import UserAutocomplete from '@/components/ssmsComponents/UserAutocomplete'
import { useRootCauses } from '@/hooks/useRootCauses'
import {
  addInvestigationRootCause,
  updateInvestigationRootCause,
  deleteInvestigationRootCause
} from '@/services/incident'


type Props = {
  open: boolean
  onClose: () => void
  investigation: InvestigationDetails | null
  locale: string
  onSuccess?: () => void
}

const InvestigationDetailsDrawer = ({ open, onClose, investigation, locale, onSuccess }: Props) => {
  const dictionary = useDictionary()
  const shared = (dictionary['shared'] as any) || {}
  const [tabValue, setTabValue] = React.useState(0)

  // Define schema inside to handle localization if needed, or outside for performance
  // Given user prefers simple fixes, I'll place it where it's safe.
  const rcaFormSchema = v.object({
    rootCause: v.pipe(v.string(), v.nonEmpty(locale === 'ar' ? 'السبب الجذري مطلوب' : 'Root Cause is required')),
    rootCauseAr: v.optional(v.string(), ''),
    actualCauser: v.pipe(v.string(), v.nonEmpty(locale === 'ar' ? 'المتسبب مطلوب' : 'Actual Causer is required')),
    actualCauserAr: v.optional(v.string(), ''),
    category: v.pipe(v.number(), v.minValue(1, 'Category is required')),
    preventionRequirement: v.pipe(v.string(), v.nonEmpty(locale === 'ar' ? 'متطلبات الوقاية مطلوبة' : 'Prevention Requirement is required')),
    preventionRequirementAr: v.optional(v.string(), ''),
    responsiblePartyId: v.pipe(v.string(), v.nonEmpty(locale === 'ar' ? 'المسؤول مطلوب' : 'Responsible Party is required'))
  })

  // Call hook unconditionally to satisfy React rules of Hooks
  const checkRcaData = investigation?.rootCauseAnalysis || []

  // We use useRootCauses here to initialize the data and get the mock refetch handler
  const rcaDataInfo = useRootCauses(investigation?.id || '', checkRcaData)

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
      render: (item: RootCauseAnalysis) => {
        const member = investigation?.teamMembers?.find(m => m.employeeId === item.responsiblePartyId)

        return member ? (locale === 'ar' ? member.nameAr || member.name : member.name) : item.responsiblePartyId || '-'
      }
    },
    {
      header: locale === 'ar' ? 'متطلبات الوقاية' : 'Prevention Requirement',
      render: (item: RootCauseAnalysis) => (
        <Typography variant='body2' sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {locale === 'ar' ? item.preventionRequirementAr || item.preventionRequirement : item.preventionRequirement}
        </Typography>
      )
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
    {
      name: 'responsiblePartyId',
      label: locale === 'ar' ? 'المسؤول' : 'Responsible Party',
      type: 'custom',
      render: (field: any, _: any, errors: any) => (
        <UserAutocomplete
          label={locale === 'ar' ? 'المسؤول' : 'Responsible Party'}
          value={field.value} // Passing the ID string or object
          onChange={(val: any) => field.onChange(val?.id || '')}
          error={Boolean(errors?.responsiblePartyId)}
          helperText={errors?.responsiblePartyId?.message}
        />
      )
    },
    { name: 'preventionRequirement', label: locale === 'ar' ? 'متطلبات الوقاية (EN)' : 'Prevention Requirement (EN)', type: 'textarea', gridCols: 2 },
    { name: 'preventionRequirementAr', label: locale === 'ar' ? 'متطلبات الوقاية' : 'Prevention Requirement (AR)', type: 'textarea', gridCols: 2 }
  ]

  return (
    <Drawer
      anchor='right'
      open={open}
      onClose={onClose}
      PaperProps={{ sx: { width: { xs: '100%', sm: 800, md: 1000, lg: 1200 }, p: 0 } }}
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

        {/* Basic Info Summary Cards */}
        <Grid container spacing={3} sx={{ mb: 8 }}>
          {[
            {
              icon: 'ri-text',
              color: 'primary',
              label: shared.Title || 'Title',
              value: locale === 'ar' ? investigation.titleAr || investigation.title : investigation.title
            },
            {
              icon: 'ri-map-pin-2-line',
              color: 'info',
              label: shared.Location || 'Location',
              value: locale === 'ar' ? investigation.locationAr || investigation.location : investigation.location
            },
            {
              icon: 'ri-user-search-line',
              color: 'warning',
              label: shared.Investigator || 'Investigator',
              value: investigation.investigatorName || '-'
            },
            {
              icon: 'ri-flag-line',
              color: 'success',
              label: shared.Status || 'Status',
              value: investigation.statusName,
              isChip: true,
              chipColor: investigation.statusColor
            }
          ].map((item, idx) => (
            <Grid item xs={12} sm={6} md={3} key={idx} {...({} as any)}>
              <Box
                sx={{
                  p: 4,
                  height: '100%',
                  bgcolor: 'background.paper',
                  borderRadius: '12px',
                  border: '1px solid',
                  borderColor: 'divider',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1.5,
                  transition: 'all 0.2s',
                  '&:hover': {
                    borderColor: `${item.color}.main`,
                    boxShadow: theme => theme.shadows[2],
                    transform: 'translateY(-2px)'
                  }
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, color: 'text.disabled' }}>
                  <Box
                    sx={{
                      width: 24,
                      height: 24,
                      borderRadius: '6px',
                      bgcolor: `${item.color}.lighterOpacity`,
                      color: `${item.color}.main`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 14
                    }}
                  >
                    <i className={item.icon} />
                  </Box>
                  <Typography variant='caption' fontWeight={700} sx={{ textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    {item.label}
                  </Typography>
                </Box>
                {item.isChip ? (
                  <Box>
                    <Chip
                      label={item.value}
                      size='small'
                      sx={{
                        fontWeight: 700,
                        bgcolor: `${item.color}.lighterOpacity`,
                        color: `${item.color}.main`,
                        borderRadius: '6px',
                        border: 'none',
                        height: 24,
                        fontSize: '0.75rem'
                      }}
                    />
                  </Box>
                ) : (
                  <Typography variant='body2' fontWeight={600} color='text.primary' sx={{ 
                    overflow: 'hidden', 
                    textOverflow: 'ellipsis', 
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical'
                  }}>
                    {item.value}
                  </Typography>
                )}
              </Box>
            </Grid>
          ))}
        </Grid>

        <Divider sx={{ mb: 4 }} />

        {/* Tabs for Separation */}
        <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}>
          <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
            <Tab label={locale === 'ar' ? 'تحليل 5W + H' : '5W + H Analysis'} />
            <Tab label={locale === 'ar' ? 'تحليل الأسباب الجذرية' : 'Root Cause Analysis'} />
          </Tabs>
        </Box>

        {/* Tab Content Section */}
        <Box sx={{ flex: 1, overflow: 'auto', mt: 4 }}>
          {tabValue === 0 && (
            <InterviewSection taskId={investigation.id} locale={locale} initialData={investigation.interviewAnswers || []} />
          )}

          {tabValue === 1 && (
            <IncidentCrudSection<RootCauseAnalysis & { id: string }, RootCauseAnalysis>
              key={`${investigation.id}-${rcaDataInfo.data.length}`}
              incidentId={investigation.id}
              title={locale === 'ar' ? 'تحليل الأسباب الجذرية' : 'Root Cause Analysis'}
              icon='ri-focus-3-line'
              iconBgColor='primary.lighter'
              iconColor='primary.main'
              addLabel={locale === 'ar' ? 'إضافة تحليل' : 'Add Analysis'}
              entityLabel={locale === 'ar' ? 'تحليل' : 'RCA Entry'}
              columns={rcaColumns as any}
              formSchema={rcaFormSchema}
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
              useData={() => rcaDataInfo}
              createService={async (id, data) => {
                if (!id) throw new Error('Missing Task ID for RCA')

                await addInvestigationRootCause(id, {
                  ...data,
                  taskId: id,
                  incidentId: investigation.incidentId
                })
                onSuccess?.()
              }}
              updateService={async (id, data) => {
                await updateInvestigationRootCause(id, data)
                onSuccess?.()
              }}
              deleteService={async id => {
                await deleteInvestigationRootCause(id)
                onSuccess?.()
              }}
              getItemName={item => item.rootCause}
              mapItemToFormValues={item => item}
            />
          )}
        </Box>
      </Box>
    </Drawer>
  )
}

export default InvestigationDetailsDrawer
