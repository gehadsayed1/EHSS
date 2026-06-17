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
  Tab,
  Tooltip
} from '@mui/material'

import * as v from 'valibot'

import type { InvestigationDetails, RootCauseAnalysis } from '@/types/incidents'
import { useDictionary } from '@/contexts/DictionaryContext'
import IncidentCrudSection from '@/components/ssmsComponents/incidents/IncidentCrudSection'
import InterviewSection from './InterviewSection'
import FieldInvestigationSection from './FieldInvestigationSection'
import UserAutocomplete from '@/components/ssmsComponents/UserAutocomplete'
import { useRootCauses } from '@/hooks/useRootCauses'
import { LikelihoodLevel, SeverityLevel, RiskLevel } from '@/types/risk/enums'
import {
  addInvestigationRootCause,
  updateInvestigationRootCause,
  deleteInvestigationRootCause
} from '@/services/incident'
import { ARABIC_REGEX, ENGLISH_REGEX } from '@/utils/validation'
import { useAppPermission } from '@/hooks/usePermissions'

import { PERMISSIONS } from '@/features/permissions/constants/permissions'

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
  const { hasPermission } = useAppPermission()
  const [tabValue, setTabValue] = React.useState(0)

  // Define schema inside to handle localization if needed, or outside for performance
  // Given user prefers simple fixes, I'll place it where it's safe.
  const rcaFormSchema = v.object({
    rootCause: v.pipe(
      v.string(),
      v.nonEmpty(shared.RootCauseEnRequired || 'Root Cause (English) is required'),
      v.regex(ENGLISH_REGEX, shared.EnglishOnly || 'Must be in English characters only')
    ),
    rootCauseAr: v.pipe(
      v.string(),
      v.nonEmpty(shared.RootCauseArRequired || 'Root Cause (Arabic) is required'),
      v.regex(ARABIC_REGEX, shared.ArabicOnly || 'Must be in Arabic characters only')
    ),
    actualCauser: v.pipe(
      v.string(),
      v.nonEmpty(shared.ActualCauserEnRequired || 'Actual Causer (English) is required'),
      v.regex(ENGLISH_REGEX, shared.EnglishOnly || 'Must be in English characters only')
    ),
    actualCauserAr: v.pipe(
      v.string(),
      v.nonEmpty(shared.ActualCauserArRequired || 'Actual Causer (Arabic) is required'),
      v.regex(ARABIC_REGEX, shared.ArabicOnly || 'Must be in Arabic characters only')
    ),
    category: v.pipe(v.number(), v.minValue(1, shared.CategoryRequired || 'Category is required')),
    likelihood: v.optional(v.number(), 0),
    severity: v.optional(v.number(), 0),
    preventionRequirement: v.pipe(
      v.string(),
      v.nonEmpty(shared.PreventionRequirementEnRequired || 'Prevention Requirement (English) is required'),
      v.regex(ENGLISH_REGEX, shared.EnglishOnly || 'Must be in English characters only')
    ),
    preventionRequirementAr: v.pipe(
      v.string(),
      v.nonEmpty(shared.PreventionRequirementArRequired || 'Prevention Requirement (Arabic) is required'),
      v.regex(ARABIC_REGEX, shared.ArabicOnly || 'Must be in Arabic characters only')
    ),
    responsiblePartyId: v.pipe(v.string(), v.nonEmpty(shared.ResponsiblePartyRequired || 'Responsible Party is required'))
  })

  // Memoize data and ID to prevent infinite re-render loops
  const rcaData = React.useMemo(() => investigation?.rootCauseAnalysis || [], [investigation?.rootCauseAnalysis])
  const taskId = React.useMemo(() => investigation?.id || '', [investigation?.id])

  // We use useRootCauses here to initialize the data and get the mock refetch handler
  const rcaDataInfo = useRootCauses(taskId, rcaData)


  if (!investigation) return null

  const rcaColumns = [
    {
      header: shared.RootCause || 'Root Cause',
      render: (item: RootCauseAnalysis) => (
        <Typography variant='body2' fontWeight={600}>
          {locale === 'ar' ? item.rootCauseAr || item.rootCause : item.rootCause}
        </Typography>
      )
    },
    {
      header: shared.ActualCauser || 'Actual Causer',
      render: (item: RootCauseAnalysis) => (locale === 'ar' ? item.actualCauserAr || item.actualCauser : item.actualCauser)
    },
    {
      header: shared.ResponsibleParty || 'Responsible',
      render: (item: RootCauseAnalysis) => {
        const member = investigation?.teamMembers?.find(
          m =>
            m?.employeeId?.toLowerCase() === item.responsiblePartyId?.toLowerCase() ||
            m?.idNumber?.toLowerCase() === item.responsiblePartyId?.toLowerCase()
        ) || (investigation?.investigatorId?.toLowerCase() === item.responsiblePartyId?.toLowerCase()
          ? { name: investigation?.investigatorName, nameAr: investigation?.investigatorName }
          : null)

        const safeId = item.responsiblePartyId || '-'
        const fallbackName = safeId.length > 30 ? (shared.UnknownUser || '(Unknown User)') : safeId

        const displayName = member
          ? (locale === 'ar' ? (member as any).nameAr || member.name : member.name)
          : fallbackName

        return (
          <Typography variant='body2' fontWeight={600} color='text.primary'>
            {displayName}
          </Typography>
        )
      }
    },
    {
      header: shared.RiskAssessment || 'Risk Assessment',
      render: (item: any) => {
        const l = item.likelihood || 0
        const s = item.severity || 0
        const score = (l + 1) * (s + 1)

        let rLevel = RiskLevel.Low

        if (score > 15) rLevel = RiskLevel.VeryHigh
        else if (score > 8) rLevel = RiskLevel.High
        else if (score > 4) rLevel = RiskLevel.Medium

        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            <Chip
              label={`${RiskLevel.getEmoji(rLevel)} ${locale === 'ar' ? RiskLevel.getArabicName(rLevel) : RiskLevel.getEnglishName(rLevel)}`}
              size='small'
              sx={{
                height: 24,
                fontSize: '0.75rem',
                fontWeight: 700,
                bgcolor: `${RiskLevel.getColor(rLevel)}.lighterOpacity`,
                color: `${RiskLevel.getColor(rLevel)}.main`,
                border: 'none',
                width: 'fit-content'
              }}
            />
            <Tooltip title={shared.LikelihoodTimesSeverity || 'Likelihood x Severity'}>
              <Typography variant='caption' sx={{ color: 'text.secondary', fontSize: '0.7rem', fontWeight: 600 }}>
                {locale === 'ar' ? LikelihoodLevel.getArabicName(l) : LikelihoodLevel.getEnglishName(l)}
                {' × '}
                {locale === 'ar' ? SeverityLevel.getArabicName(s) : SeverityLevel.getEnglishName(s)}
              </Typography>
            </Tooltip>
          </Box>
        )
      }
    },
    {
      header: shared.PreventionRequirement || 'Prevention Requirement',
      render: (item: RootCauseAnalysis) => (
        <Typography variant='body2' sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {locale === 'ar' ? item.preventionRequirementAr || item.preventionRequirement : item.preventionRequirement}
        </Typography>
      )
    }
  ]

  const rcaFields = [
    { name: 'rootCause', label: shared.RootCauseEn || 'Root Cause (EN)', type: 'text', gridCols: 2 },
    { name: 'rootCauseAr', label: shared.RootCauseAr || 'Root Cause (AR)', type: 'text', gridCols: 2 },
    { name: 'actualCauser', label: shared.ActualCauserEn || 'Actual Causer (EN)', type: 'text' },
    { name: 'actualCauserAr', label: shared.ActualCauserAr || 'Actual Causer (AR)', type: 'text' },
    {
      name: 'category',
      label: shared.Category || 'Category',
      type: 'select',
      options: [
        { value: 1, label: 'Unsafe Act' },
        { value: 2, label: 'Unsafe Condition' },
        { value: 3, label: 'Management System Failure' }
      ]
    },
    {
      name: 'responsiblePartyId',
      label: shared.ResponsibleParty || 'Responsible Party',
      type: 'custom',
      render: (field: any, _: any, errors: any) => (
        <UserAutocomplete
          label={shared.ResponsibleParty || 'Responsible Party'}
          value={field.value} // Passing the ID string or object
          onChange={(val: any) => field.onChange(val?.id || '')}
          error={Boolean(errors?.responsiblePartyId)}
          helperText={errors?.responsiblePartyId?.message}
        />
      )
    },
    {
      name: 'likelihood',
      label: shared.LikelihoodOfRecurrence || 'Likelihood of Recurrence',
      type: 'select',
      options: LikelihoodLevel.getAllLevels().map(l => ({
        value: l.value,
        label: locale === 'ar' ? l.arabicName : l.englishName
      }))
    },
    {
      name: 'severity',
      label: shared.SeverityOfConsequence || 'Severity of Consequence',
      type: 'select',
      options: SeverityLevel.getAllLevels().map(s => ({
        value: s.value,
        label: locale === 'ar' ? s.arabicName : s.englishName
      }))
    },
    { name: 'preventionRequirement', label: shared.PreventionRequirementEn || 'Prevention Requirement (EN)', type: 'textarea', gridCols: 2 },
    { name: 'preventionRequirementAr', label: shared.PreventionRequirementAr || 'Prevention Requirement (AR)', type: 'textarea', gridCols: 2 }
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
              {shared.InvestigationDetails || 'Investigation Details'}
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
            <Grid size={{ xs: 12, sm: 6, md: 3 }} key={idx}>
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
        {(() => {
          const availableSubTabs = [
            {
              id: 'field',
              label: shared.FieldInvestigation || 'Field Investigation',
              component: (
                <FieldInvestigationSection
                  taskId={investigation.id}
                  incidentId={investigation.incidentId}
                  locale={locale}
                  initialData={investigation.fieldInvestigation}
                  onSuccess={onSuccess}
                />
              ),
              permission: PERMISSIONS.INVESTIGATIONS.FIELD
            },
            {
              id: 'interview',
              label: shared.FiveWHAnalysis || '5W + H Analysis',
              component: (
                <InterviewSection taskId={investigation.id} locale={locale} initialData={investigation.interviewAnswers || []} onSuccess={onSuccess} />
              ),
              permission: PERMISSIONS.INVESTIGATIONS.INTERVIEW
            },
            {
              id: 'rca',
              label: shared.RootCauseAnalysis || 'Root Cause Analysis',
              component: (
                <IncidentCrudSection<RootCauseAnalysis & { id: string }, RootCauseAnalysis>
                  key={`${investigation.id}-${rcaDataInfo.data.length}`}
                  incidentId={investigation.id}
                  title={shared.RootCauseAnalysis || 'Root Cause Analysis'}
                  icon='ri-focus-3-line'
                  iconBgColor='primary.lighter'
                  iconColor='primary.main'
                  addLabel={shared.AddAnalysis || 'Add Analysis'}
                  entityLabel={shared.RCAEntry || 'RCA Entry'}
                  columns={rcaColumns as any}
                  formSchema={rcaFormSchema}
                  defaultFormValues={{
                    rootCause: '',
                    rootCauseAr: '',
                    actualCauser: '',
                    actualCauserAr: '',
                    category: '',
                    likelihood: '',
                    severity: '',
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
                    console.log('Updating RCA:', { taskId: investigation.id, rootCauseId: id })
                    await updateInvestigationRootCause(investigation.id, { ...data, id })
                    onSuccess?.()
                  }}
                  deleteService={async id => {
                    await deleteInvestigationRootCause(id)
                    onSuccess?.()
                  }}
                  getItemName={item => item.rootCause}
                  addPermission={PERMISSIONS.ROOT_CAUSE_ANALYSIS.CREATE}
                  editPermission={PERMISSIONS.ROOT_CAUSE_ANALYSIS.EDIT}
                  deletePermission={PERMISSIONS.ROOT_CAUSE_ANALYSIS.EDIT}
                  mapItemToFormValues={item => ({
                    ...item,
                    category: item.category ? Number(item.category) : 1,
                    likelihood: item.likelihood !== undefined && item.likelihood !== null ? Number(item.likelihood) : 0,
                    severity: item.severity !== undefined && item.severity !== null ? Number(item.severity) : 0,
                  } as any)}
                />
              ),
              permission: PERMISSIONS.ROOT_CAUSE_ANALYSIS.VIEW
            }
          ].filter(t => !t.permission || hasPermission(t.permission))

          return (
            <>
              <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}>
                <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
                  {availableSubTabs.map((tab, idx) => (
                    <Tab key={tab.id} label={tab.label} />
                  ))}
                </Tabs>
              </Box>

              <Box sx={{ flex: 1, overflow: 'auto', mt: 4 }}>
                {availableSubTabs[tabValue]?.component}
              </Box>
            </>
          )
        })()}
      </Box>
    </Drawer>
  )
}

export default InvestigationDetailsDrawer
