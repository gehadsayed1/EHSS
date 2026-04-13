'use client'

import type { SyntheticEvent } from 'react'
import { useState } from 'react'

import { Controller, useForm } from 'react-hook-form'
import {
  Card,
  CardContent,
  CardActions,
  TextField,
  Button,
  Tab,
  Divider,
  FormHelperText,
  Dialog,
  DialogTitle,
  Typography,
  DialogContent,
  MenuItem
} from '@mui/material'
import TabContext from '@mui/lab/TabContext'
import TabList from '@mui/lab/TabList'
import TabPanel from '@mui/lab/TabPanel'

import * as v from 'valibot'

import { valibotResolver } from '@hookform/resolvers/valibot'

import { Shield } from 'lucide-react'

import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'

import { useDictionary } from '@/contexts/DictionaryContext'
import FileUploader from '@/components/ssmsComponents/FileUploader'
import SignaturePadField from '@/components/ssmsComponents/SignaturePadField'
import type { LibraryDocument, LibraryPickerItem } from '@/types/smss/documentLibraryTypes'
import LibraryPickerModal from '@/components/ssmsComponents/LibraryPickerModal'

/* export const SafetyPolicySchema = v.object({
  // المجموعة 1
  companyName: v.pipe(v.string(), v.minLength(1, 'اسم الشركة مطلوب')),
  companyLogo: v.optional(
    v.pipe(
      v.instance(File, 'Please select a valid file'),
      v.mimeType(['image/jpeg', 'image/png', 'image/webp'], 'Only JPEG, PNG and WebP are allowed'),
      v.maxSize(1024 * 1024 * 5, 'Max file size is 5MB')
    )
  ),
  introduction: v.pipe(v.string(), v.minLength(1, 'المقدمة مطلوبة')),
  vision: v.pipe(v.string(), v.minLength(1, 'الرؤية مطلوبة')),
  goals: v.pipe(v.string(), v.minLength(1, 'الأهداف مطلوبة')),
  values: v.pipe(v.string(), v.minLength(1, 'القيم مطلوبة')),
  managementCommitments: v.pipe(v.string(), v.minLength(1, 'التزامات الإدارة مطلوبة')),
  rightsAndDuties: v.pipe(v.string(), v.minLength(1, 'الحقوق والواجبات مطلوبة')),

  // المجموعة 2
  riskManagementPlans: v.string(),
  riskMatrix: v.string(),
  controlSystems: v.string(),
  reviewSchedules: v.string(),
  safetyRecords: v.string(),

  // المجموعة 3
  contractRequirements: v.string(),
  performanceStandards: v.string(),
  trainingSystem: v.string(),
  communicationMethods: v.string(),
  reportingSystem: v.string(),
  ambulanceTeam: v.string(),

  // المجموعة 4
  policyNumber: v.pipe(v.string(), v.minLength(1, 'رقم السياسة مطلوب')),
  policyDate: v.nullable(v.date('تاريخ غير صالح')),

  preparedBy: v.pipe(v.string(), v.minLength(1, 'اسم المعد مطلوب')),
  preparedBySignature: v.nullable(v.any()),

  safetyManager: v.pipe(v.string(), v.minLength(1, 'اسم مدير السلامة مطلوب')),
  safetyManagerSignature: v.nullable(v.any()),

  owner: v.pipe(v.string(), v.minLength(1, 'اسم صاحب الشركة مطلوب')),
  ownerSignature: v.nullable(v.any()),

  officialBody: v.pipe(v.string(), v.minLength(1, 'اسم الجهة الرسمية مطلوب')),
  officialBodySignature: v.nullable(v.any())
}) */
export const SafetyPolicySchema = v.object({
  companyName: v.pipe(v.string(), v.minLength(1, 'اسم الشركة مطلوب')),
  companyLogo: v.optional(
    v.pipe(
      v.instance(File, 'Please select a valid file'),
      v.mimeType(['image/jpeg', 'image/png', 'image/webp'], 'Only JPEG, PNG and WebP are allowed'),
      v.maxSize(1024 * 1024 * 5, 'Max file size is 5MB')
    )
  ),

  // المعلومات الأساسية (POL-YYYY-###)
  policyNumber: v.pipe(v.string(), v.minLength(1, 'رقم السياسة مطلوب')),
  version: v.pipe(v.string(), v.minLength(1, 'الإصدار مطلوب')),
  effectiveDate: v.pipe(v.string(), v.minLength(1, 'تاريخ الاعتماد مطلوب')),
  reviewDate: v.pipe(v.string(), v.minLength(1, 'تاريخ المراجعة مطلوب')),
  ownerDepartmentId: v.pipe(v.string(), v.minLength(1, 'مالك السياسة مطلوب')),
  status: v.pipe(v.string(), v.minLength(1, 'حالة السياسة مطلوبة')),
  policyPdf: v.pipe(
    v.any(),
    v.check(file => file instanceof File && file.size > 0, 'ملف السياسة مطلوب'),

    v.check(file => file instanceof File && file.size <= 1 * 1024 * 1024, 'حجم الملف يجب أن يكون أقل من 1 ميجابايت'),

    v.check(file => file instanceof File && file.type === 'application/pdf', 'يجب رفع ملف بصيغة PDF فقط')
  ),
  introduction: v.string(),
  introductionAr: v.pipe(v.string(), v.minLength(1, 'المقدمة مطلوبة')),
  vision: v.string(),
  visionAr: v.pipe(v.string(), v.minLength(1, 'الرؤية مطلوبة')),
  objectives: v.string(),
  objectivesAr: v.pipe(v.string(), v.minLength(1, 'الأهداف مطلوبة')),
  values: v.string(),
  valuesAr: v.pipe(v.string(), v.minLength(1, 'القيم مطلوبة')),
  managementCommitments: v.string(),
  managementCommitmentsAr: v.pipe(v.string(), v.minLength(1, 'التزامات الإدارة مطلوبة')),
  rightsAndDuties: v.string(),
  rightsAndDutiesAr: v.pipe(v.string(), v.minLength(1, 'الحقوق والواجبات مطلوبة')),

  riskManagementPlans: v.optional(v.string()),
  riskManagementPlansAr: v.optional(v.string()),
  riskMatrix: v.optional(v.string()),
  riskMatrixAr: v.optional(v.string()),
  controlSystems: v.optional(v.string()),
  controlSystemsAr: v.optional(v.string()),
  auditSchedules: v.optional(v.string()),
  auditSchedulesAr: v.optional(v.string()),
  safetyRecords: v.optional(v.string()),
  safetyRecordsAr: v.optional(v.string()),

  contractRequirements: v.optional(v.string()),
  contractRequirementsAr: v.optional(v.string()),
  performanceCriteria: v.optional(v.string()),
  performanceCriteriaAr: v.optional(v.string()),
  trainingSystem: v.optional(v.string()),
  trainingSystemAr: v.optional(v.string()),
  communicationMethods: v.optional(v.string()),
  communicationMethodsAr: v.optional(v.string()),
  reportingSystem: v.optional(v.string()),
  reportingSystemAr: v.optional(v.string()),
  firstAidTeam: v.optional(v.string()),
  firstAidTeamAr: v.optional(v.string()),

  approvals: v.array(
    v.object({
      approverRole: v.string(),
      approverName: v.string(),
      signatureUrl: v.optional(v.string()),
      approvedAt: v.optional(v.string())
    })
  ),

  pdfUrl: v.optional(v.string())
})
export type SafetyPolicySchema = v.InferInput<typeof SafetyPolicySchema>

type SafetyPolicyFormTabsProps = {
  open: boolean
  setOpen: (open: boolean) => void
  mode?: 'edit' | 'view'
}

const SafetyPolicyFormTabs = ({ open, setOpen, mode = 'edit' }: SafetyPolicyFormTabsProps) => {
  const isView = mode === 'view'

  const dictionary = useDictionary()

  const [tabValue, setTabValue] = useState('basic')

  // Library Picker state
  const [pickerOpen, setPickerOpen] = useState(false)
  const [pickerTarget, setPickerTarget] = useState<string>('')
  const [attachedFiles, setAttachedFiles] = useState<Record<string, LibraryDocument>>({})

  const openPickerFor = (fieldKey: string) => {
    setPickerTarget(fieldKey)
    setPickerOpen(true)
  }

  const handlePickerSelect = (item: LibraryDocument) => {
    setAttachedFiles(prev => ({ ...prev, [pickerTarget]: item }))
  }

  const handleClose = () => {
    setOpen(false)
  }

  /* const handleTabChange = async (event: SyntheticEvent, newValue: string) => {
    const fieldsByTab: Record<string, (keyof SafetyPolicySchema)[]> = {
      basic: ['companyName', 'introduction', 'vision', 'goals', 'values', 'managementCommitments', 'rightsAndDuties'],
      risks: ['riskManagementPlans', 'riskMatrix', 'controlSystems', 'reviewSchedules', 'safetyRecords'],
      operations: [
        'contractRequirements',
        'performanceStandards',
        'trainingSystem',
        'reportingSystem',
        'ambulanceTeam',
        'communicationMethods'
      ]
    }

    const currentFields = fieldsByTab[tabValue]

    const tabOrder = ['basic', 'risks', 'operations', 'signatures']
    const currentIndex = tabOrder.indexOf(tabValue)
    const nextIndex = tabOrder.indexOf(newValue)

    
    console.log(nextIndex, +currentIndex)

    if (nextIndex <= +currentIndex) {
      setTabValue(newValue)
      console.log(newValue)
    } else {
      //const valid = await trigger(currentFields)
      const valid = true

      if (valid) setTabValue(newValue)
    }
  } */

  /* const {
    control,
    handleSubmit,
    reset,
    trigger,
    formState: { errors }
  } = useForm<SafetyPolicySchema>({
    resolver: valibotResolver(SafetyPolicySchema),
    mode: 'onChange',
    defaultValues: {
      companyName: '',
      companyLogo: undefined,
      introduction: '',
      vision: '',
      goals: '',
      values: '',
      managementCommitments: '',
      rightsAndDuties: '',
      riskManagementPlans: '',
      riskMatrix: '',
      controlSystems: '',
      reviewSchedules: '',
      safetyRecords: '',
      contractRequirements: '',
      performanceStandards: '',
      trainingSystem: '',
      communicationMethods: '',
      reportingSystem: '',
      ambulanceTeam: '',
      policyNumber: '',
      policyDate: null,
      preparedBy: '',
      preparedBySignature: null,
      safetyManager: '',
      safetyManagerSignature: null,
      owner: '',
      ownerSignature: null,
      officialBody: '',
      officialBodySignature: null
    }
  }) */
  const {
    control,
    handleSubmit,
    reset,
    trigger,
    formState: { errors }
  } = useForm<SafetyPolicySchema>({
    resolver: valibotResolver(SafetyPolicySchema),
    mode: 'onChange',
    defaultValues: {
      policyNumber: `POL-${new Date().getFullYear()}-001`,
      version: '1.0.0',
      companyName: '',
      companyLogo: undefined,
      effectiveDate: new Date().toISOString(),
      reviewDate: '',
      ownerDepartmentId: '',

      // الأقسام (Ar & En)
      introductionAr: '',
      introduction: '',
      visionAr: '',
      vision: '',
      objectivesAr: '',
      objectives: '',
      valuesAr: '',
      values: '',
      managementCommitmentsAr: '',
      managementCommitments: '',
      rightsAndDutiesAr: '',
      rightsAndDuties: '',

      riskManagementPlansAr: '',
      riskMatrixAr: '',
      controlSystemsAr: '',
      auditSchedulesAr: '',
      safetyRecordsAr: '',
      contractRequirementsAr: '',
      performanceCriteriaAr: '',
      trainingSystemAr: '',
      communicationMethodsAr: '',
      reportingSystemAr: '',
      firstAidTeamAr: '',

      approvals: [
        { approverRole: 'PreparedBy', approverName: '' },
        { approverRole: 'SafetyManager', approverName: '' },
        { approverRole: 'Owner', approverName: '' },
        { approverRole: 'OfficialBody', approverName: '' }
      ]
    }
  })

  const handleTabChange = async (event: SyntheticEvent, newValue: string) => {
    const fieldsByTab: Record<string, (keyof SafetyPolicySchema)[]> = {
      basic: [
        'policyNumber',
        'version',
        'effectiveDate',
        'reviewDate',
        'ownerDepartmentId',
        'status',
        'policyPdf',
        'companyName',
        'companyLogo'
      ],
      sections: [
        'introductionAr',
        'visionAr',
        'objectivesAr',
        'valuesAr',
        'managementCommitmentsAr',
        'rightsAndDutiesAr',
        'communicationMethodsAr'
      ],
      plans: [
        'riskManagementPlansAr',
        'riskMatrixAr',
        'controlSystemsAr',
        'auditSchedulesAr',
        'safetyRecordsAr',
        'contractRequirementsAr',
        'performanceCriteriaAr',
        'trainingSystemAr',
        'reportingSystemAr',
        'firstAidTeamAr'
      ],
      signatures: ['approvals']
    }

    const tabOrder = ['basic', 'company', 'risks', 'signatures']
    const currentIndex = tabOrder.indexOf(tabValue)
    const nextIndex = tabOrder.indexOf(newValue)

    if (nextIndex <= currentIndex) {
      setTabValue(newValue)
    } else {
      const currentFields = fieldsByTab[tabValue]

      const isStepValid = await trigger(currentFields)

      if (isStepValid) {
        setTabValue(newValue)
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    }
  }

  const tabOrder = ['basic', 'company', 'risks', 'signatures']

  const handleSaveAndNext = async () => {
    const isTabValid = true

    //const isTabValid = await trigger(currentFields)

    if (isTabValid) {
      const currentIndex = tabOrder.indexOf(tabValue)

      if (currentIndex < tabOrder.length - 1) {
        const nextTab = tabOrder[currentIndex + 1]

        setTabValue(nextTab)
        window.scrollTo({ top: 0, behavior: 'smooth' })
      } else {
        handleSubmit(onFinalSubmit)()
      }
    } else {
      console.log('يوجد أخطاء في التاب الحالية')
    }
  }

  const onFinalSubmit = (data: SafetyPolicySchema) => {
    console.log('Final Data to Server:', data)
    alert('تم حفظ السياسة بالكامل بنجاح!')
  }

  return (
    <Dialog
      fullWidth
      sx={{
        '& .MuiDialog-paper': {
          background: 'var(--c1-bg-color)'
        }
      }}
      className=''
      open={open}
      onClose={handleClose}
      maxWidth='md'
      scroll='body'
      closeAfterTransition={false}
    >
      <div className='[background:var(--c1-bg-linear)]'>
        <DialogTitle
          sx={{ paddingTop: '40px' }}
          variant='h4'
          className='flex gap-2 justify-center items-center  sm:pbe-6 sm:pli-16'
        >
          <div className='flex items-start justify-center aspect-square w-14 p-3 bg-[var(--mui-palette-primary-main)] rounded-full'>
            <Shield className='w-8 h-8 text-[var(--mui-palette-primary-contrastText)]' />
          </div>
          <div className='max-sm:is-[80%] max-sm:text-center'>
            {isView
              ? dictionary['module_1'].safetyPolicy.Add_New_Policy
              : dictionary['module_1'].safetyPolicy.Edit_New_Policy}
          </div>
        </DialogTitle>
        <DialogContent sx={{ boxShadow: 0 }}>
          <TabContext value={tabValue}>
            <TabList
              onChange={handleTabChange}
              variant='scrollable'
              scrollButtons={false}
              sx={{
                minHeight: 40,

                p: '8px 4px',
                '& .MuiTabs-flexContainer': {
                  justifyContent: 'center',
                  display: 'flex',
                  gap: '8px'
                },
                '& .MuiTabs-scroller': {
                  flex: 'unset',
                  margin: '0 auto'
                },
                '& .MuiTabs-indicator': {
                  display: 'none'
                },
                '& .MuiTabs-list': {
                  display: 'flex',
                  alignItems: 'cenetr',
                  justifyContent: 'cenetr',
                  backgroundColor: 'rgb(var(--mui-palette-primary-mainChannel) / 0.06)',
                  borderRadius: '50px',
                  padding: '8px'
                },
                '& .MuiTab-root': {
                  px: 4,
                  py: 1,
                  minHeight: 40,
                  textTransform: 'none',
                  borderRadius: '50px',
                  zIndex: 1,
                  transition: 'all 0.2s ease-in-out',

                  color: 'text.secondary',
                  '&.Mui-selected': {
                    color: '#fff',
                    backgroundColor: 'rgb(var(--mui-palette-primary-mainChannel))',
                    boxShadow: '0 4px 12px rgb(var(--mui-palette-primary-mainChannel) / 0.3)'
                  },
                  '&:hover': {
                    color: '#fff',
                    backgroundColor: 'rgb(var(--mui-palette-primary-mainChannel))',
                    borderBlockEnd: 'unset'
                  }
                }
              }}
            >
              <Tab
                icon={<i className=' ri-shield-check-line' />}
                iconPosition='start'
                label={dictionary['module_1'].safetyPolicy.tabs.mainInfo}
                value='basic'
                sx={{ '& i': { fontSize: 20 } }}
              />

              <Tab
                icon={<i className='ri-file-list-3-line ' />}
                iconPosition='start'
                label={dictionary['module_1'].safetyPolicy.tabs.basic}
                value='company'
                sx={{ '& i': { fontSize: 20 } }}
              />

              <Tab
                icon={<i className='ri-alert-line ' />}
                iconPosition='start'
                label={dictionary['module_1'].safetyPolicy.tabs.risks}
                value='risks'
                sx={{ '& i': { fontSize: 20 } }}
              />

              <Tab
                icon={<i className='ri-upload-2-line' />}
                iconPosition='start'
                label={dictionary['module_1'].safetyPolicy.tabs.signatures}
                value='signatures'
                sx={{ '& i': { fontSize: 20 } }}
              />
            </TabList>

            <form className='grid grid-cols-1 gap-5 p-6 m-auto flex-1 w-full max-w-[1200px]'>
              <CardContent>
                {/* المجموعة 1: معلومات أساسية */}
                <TabPanel value='basic'>
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-5'>
                    <Controller
                      name='policyNumber'
                      control={control}
                      render={({ field, fieldState }) => (
                        <TextField
                          {...field}
                          fullWidth
                          label={dictionary['module_1'].safetyPolicy.policyNumber}
                          error={!!fieldState.error}
                          helperText={fieldState.error?.message}
                        />
                      )}
                    />
                    <Controller
                      name='version'
                      control={control}
                      render={({ field, fieldState }) => (
                        <TextField
                          {...field}
                          fullWidth
                          label={dictionary['module_1'].safetyPolicy.version}
                          error={!!fieldState.error}
                          helperText={fieldState.error?.message}
                        />
                      )}
                    />
                    <Controller
                      name='effectiveDate'
                      control={control}
                      render={({ field, fieldState }) => (
                        <AppReactDatepicker
                          selected={field.value ? new Date(field.value) : null}
                          onChange={date => field.onChange(date?.toISOString())}
                          customInput={
                            <TextField
                              fullWidth
                              label={dictionary['module_1'].safetyPolicy.effectiveDate}
                              error={!!fieldState.error}
                              helperText={fieldState.error?.message}
                            />
                          }
                        />
                      )}
                    />
                    <Controller
                      name='reviewDate'
                      control={control}
                      render={({ field, fieldState }) => (
                        <AppReactDatepicker
                          selected={field.value ? new Date(field.value) : null}
                          onChange={date => field.onChange(date?.toISOString())}
                          customInput={
                            <TextField
                              fullWidth
                              label={dictionary['module_1'].safetyPolicy.reviewDate}
                              error={!!fieldState.error}
                              helperText={fieldState.error?.message}
                            />
                          }
                        />
                      )}
                    />
                    <Controller
                      name='status'
                      control={control}
                      render={({ field, fieldState }) => (
                        <TextField
                          {...field}
                          select
                          fullWidth
                          label={dictionary['module_1'].safetyPolicy.status}
                          error={!!fieldState.error}
                          helperText={fieldState.error?.message}
                        >
                          <MenuItem value='draft'>مسودة</MenuItem>
                          <MenuItem value='active'>سارية</MenuItem>
                        </TextField>
                      )}
                    />
                    <div className='md:col-span-2'>
                      <Controller
                        name='policyPdf'
                        control={control}
                        render={({ field, fieldState }) => (
                          <FileUploader
                            value={field.value}
                            onChange={field.onChange}
                            label={dictionary['module_1'].safetyPolicy.policyPdf}
                            error={fieldState.error?.message}
                          />
                        )}
                      />
                    </div>
                  </div>
                </TabPanel>

                <TabPanel value='company'>
                  <div className='grid grid-cols-1 gap-5'>
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-5'>
                      <Controller
                        name='companyName'
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            fullWidth
                            label={dictionary['module_1'].safetyPolicy.fields.companyName}
                          />
                        )}
                      />
                      <Controller
                        name='companyLogo'
                        control={control}
                        render={({ field }) => (
                          <FileUploader
                            value={field.value}
                            onChange={field.onChange}
                            label={dictionary['module_1'].safetyPolicy.fields.companyLogo}
                          />
                        )}
                      />
                    </div>

                    {['introduction', 'vision', 'objectives', 'values', 'managementCommitments', 'rightsAndDuties'].map(
                      baseName => (
                        <div key={baseName} className='grid grid-cols-1 md:grid-cols-2 gap-4 border-b pb-4'>
                          {/* النسخة العربية */}
                          <Controller
                            name={`${baseName}Ar` as any}
                            control={control}
                            render={({ field, fieldState }) => (
                              <TextField
                                {...field}
                                fullWidth
                                multiline
                                rows={3}
                                label={`${dictionary['module_1'].safetyPolicy.fields[baseName as keyof typeof dictionary.module_1.safetyPolicy.fields]} (العربية)`}
                                error={!!fieldState.error}
                                helperText={fieldState.error?.message}
                              />
                            )}
                          />
                          {/* النسخة الإنجليزية */}
                          <Controller
                            name={baseName as any}
                            control={control}
                            render={({ field, fieldState }) => (
                              <TextField
                                {...field}
                                fullWidth
                                multiline
                                rows={3}
                                label={`${dictionary['module_1'].safetyPolicy.fields[baseName as keyof typeof dictionary.module_1.safetyPolicy.fields]} (English)`}
                                error={!!fieldState.error}
                                helperText={fieldState.error?.message}
                              />
                            )}
                          />
                          <div className='flex items-start gap-2 mt-2'>
                            <div className='flex-1'>
                              <FileUploader
                                label={dictionary['module_1'].safetyPolicy.fields.uploadFile}
                                acceptType='all'
                              />
                            </div>
                            <Button
                              variant='outlined'
                              size='small'
                              startIcon={<i className='ri-book-open-line' />}
                              onClick={() => openPickerFor(fieldName)}
                              sx={{ mt: 0.5, whiteSpace: 'nowrap' }}
                            >
                              من المكتبة
                            </Button>
                          </div>
                          {attachedFiles[fieldName] && (
                            <div className='flex items-center gap-2 mt-1 p-2 rounded bg-[var(--mui-palette-action-hover)]'>
                              <i className='ri-file-line text-primary' />
                              <Typography variant='caption' className='flex-1 truncate'>
                                {attachedFiles[fieldName].fileName}
                              </Typography>
                              <i
                                className='ri-close-line text-error cursor-pointer'
                                onClick={() =>
                                  setAttachedFiles(prev => {
                                    const next = { ...prev }

                                    delete next[fieldName]

                                    return next
                                  })
                                }
                              />
                            </div>
                          )}
                          <div className='flex items-start gap-2 mt-2'>
                            <div className='flex-1'>
                              <FileUploader
                                label={dictionary['module_1'].safetyPolicy.fields.uploadFile}
                                acceptType='all'
                              />
                            </div>
                            <Button
                              variant='outlined'
                              size='small'
                              startIcon={<i className='ri-book-open-line' />}
                              onClick={() => openPickerFor(fieldName)}
                              sx={{ mt: 0.5, whiteSpace: 'nowrap' }}
                            >
                              من المكتبة
                            </Button>
                          </div>
                          {attachedFiles[fieldName] && (
                            <div className='flex items-center gap-2 mt-1 p-2 rounded bg-[var(--mui-palette-action-hover)]'>
                              <i className='ri-file-line text-primary' />
                              <Typography variant='caption' className='flex-1 truncate'>
                                {attachedFiles[fieldName].fileName}
                              </Typography>
                              <i
                                className='ri-close-line text-error cursor-pointer'
                                onClick={() =>
                                  setAttachedFiles(prev => {
                                    const next = { ...prev }

                                    delete next[fieldName]

                                    return next
                                  })
                                }
                              />
                            </div>
                          )}
                        </div>
                      )
                    )}
                  </div>
                </TabPanel>

                <TabPanel value='risks'>
                  <div className='grid grid-cols-1 gap-6'>
                    {[
                      'riskManagementPlans',
                      'riskMatrix',
                      'controlSystems',
                      'auditSchedules',
                      'safetyRecords',
                      'contractRequirements',
                      'performanceCriteria',
                      'trainingSystem',
                      'communicationMethods',
                      'reportingSystem',
                      'firstAidTeam'
                    ].map(baseName => (
                      <div
                        key={baseName}
                        className='p-4 border rounded-lg bg-actionHover grid grid-cols-1 md:grid-cols-2 gap-4'
                      >
                        <div className='md:col-span-2 font-bold'>
                          {
                            dictionary['module_1'].safetyPolicy.fields[
                              baseName as keyof typeof dictionary.module_1.safetyPolicy.fields
                            ]
                          }
                        </div>

                        <Controller
                          name={`${baseName}Ar` as any}
                          control={control}
                          render={({ field, fieldState }) => (
                            <TextField
                              {...field}
                              fullWidth
                              multiline
                              rows={2}
                              label='الوصف بالعربية'
                              error={!!fieldState.error}
                              helperText={fieldState.error?.message}
                            />
                          )}
                        />

                        <Controller
                          name={baseName as any}
                          control={control}
                          render={({ field, fieldState }) => (
                            <TextField
                              {...field}
                              fullWidth
                              multiline
                              rows={2}
                              label='Description in English'
                              error={!!fieldState.error}
                              helperText={fieldState.error?.message}
                            />
                          )}
                        />
                        <div className='flex items-start gap-2 mt-2'>
                          <div className='flex-1'>
                            <FileUploader
                              label={dictionary['module_1'].safetyPolicy.fields.uploadFile}
                              acceptType='all'
                            />
                          </div>
                          <Button
                            variant='outlined'
                            size='small'
                            startIcon={<i className='ri-book-open-line' />}
                            onClick={() => openPickerFor(fieldName)}
                            sx={{ mt: 0.5, whiteSpace: 'nowrap' }}
                          >
                            من المكتبة
                          </Button>

                          <div className='md:col-span-2'>
                            <div className='flex items-center  gap-2 mt-2'>
                              <div className='flex-1'>
                                <Controller
                                  name={`${baseName}File` as any}
                                  control={control}
                                  render={({ field }) => (
                                    <FileUploader
                                      value={field.value}
                                      onChange={field.onChange}
                                      label={dictionary['module_1'].safetyPolicy.fields.uploadFile}
                                      acceptType='all'
                                    />
                                  )}
                                />
                              </div>
                              <Button
                                variant='outlined'
                                size='small'
                                startIcon={<i className='ri-book-open-line' />}
                                onClick={() => openPickerFor(baseName)}
                                sx={{ mt: 0.5, whiteSpace: 'nowrap' }}
                              >
                                من المكتبة
                              </Button>
                            </div>

                            {attachedFiles[baseName] && (
                              <div className='flex items-center gap-2 mt-1 p-2 rounded bg-[var(--mui-palette-action-hover)] border'>
                                <i className='ri-file-line text-primary' />
                                <Typography variant='caption' className='flex-1 truncate'>
                                  {attachedFiles[baseName].fileName}
                                </Typography>
                                <i
                                  className='ri-close-line text-error cursor-pointer'
                                  onClick={() =>
                                    setAttachedFiles(prev => {
                                      const next = { ...prev }

                                      delete next[baseName]

                                      return next
                                    })
                                  }
                                />
                              </div>
                            )}
                            {attachedFiles[fieldName] && (
                              <div className='flex items-center gap-2 mt-1 p-2 rounded bg-[var(--mui-palette-action-hover)]'>
                                <i className='ri-file-line text-primary' />
                                <Typography variant='caption' className='flex-1 truncate'>
                                  {attachedFiles[fieldName].fileName}
                                </Typography>
                                <i
                                  className='ri-close-line text-error cursor-pointer'
                                  onClick={() =>
                                    setAttachedFiles(prev => {
                                      const next = { ...prev }

                                      delete next[fieldName]

                                      return next
                                    })
                                  }
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </TabPanel>

                <TabPanel value='signatures'>
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                    {['preparedBySign', 'safetyManagerSign', 'ownerSign', 'officialBodySign'].map((key, index) => (
                      <div key={key} className='p-4 border border-dashed rounded-lg space-y-4'>
                        {/* عنوان القسم (توقيع معد السياسة، إلخ) */}
                        <Typography variant='h6' color='primary' className='mb-2'>
                          {
                            dictionary['module_1'].safetyPolicy.fields[
                              key as keyof typeof dictionary.module_1.safetyPolicy.fields
                            ]
                          }
                        </Typography>

                        <Controller
                          name={`approvals.${index}.approverName` as any}
                          control={control}
                          render={({ field, fieldState }) => (
                            <TextField
                              {...field}
                              fullWidth
                              label={dictionary['module_1'].safetyPolicy.approverName}
                              placeholder='أدخل الاسم هنا...'
                              error={!!fieldState.error}
                              helperText={fieldState.error?.message}
                            />
                          )}
                        />

                        <Controller
                          name={`approvals.${index}.signature` as any}
                          control={control}
                          render={({ field, fieldState }) => (
                            <div>
                              <Typography variant='caption' sx={{ mb: 1, display: 'block' }}>
                                {dictionary['module_1'].safetyPolicy.signature}
                              </Typography>
                              <SignaturePadField value={field.value} onChange={field.onChange} />
                              {fieldState.error && <FormHelperText error>{fieldState.error.message}</FormHelperText>}
                            </div>
                          )}
                        />
                      </div>
                    ))}
                  </div>
                </TabPanel>
              </CardContent>

              <Divider />
              <CardActions sx={{ justifyContent: 'end' }}>
                <Button type='button' variant='contained' onClick={handleSaveAndNext}>
                  {tabValue === 'signatures'
                    ? dictionary['module_1'].safetyPolicy.buttons.savePolicy
                    : dictionary['shared'].next}
                </Button>
                <Button type='button' variant='outlined' color='secondary' onClick={() => reset()}>
                  {dictionary['module_1'].safetyPolicy.buttons.reset}
                </Button>
              </CardActions>
            </form>
          </TabContext>
        </DialogContent>
      </div>

      <LibraryPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={handlePickerSelect}
        sourceModule='SafetyPolicy'
      />

      <LibraryPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={handlePickerSelect}
        sourceModule='SafetyPolicy'
      />
    </Dialog>
  )
}

export default SafetyPolicyFormTabs
