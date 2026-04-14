'use client'

import type { SyntheticEvent } from 'react'
import { useEffect, useState } from 'react'

import { useParams } from 'next/navigation'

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
  MenuItem,
  Autocomplete,
  CircularProgress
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
import { getDepartments } from '@/services/departmentService'
import type { DepartmentType } from '@/types/smss/module1Types'
import safetyPolicyService from '@/services/(companyDataModule)/safetyPolicyServices'
import { useSafetyPolicy } from '@/hooks/useSafetyPolicy'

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
  companyName: v.optional(v.string()),
  companyLogo: v.nullish( 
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
  const params = useParams()

  const { lang: locale } = params
  const { refetch } = useSafetyPolicy({ Page: 1, PageSize: 10 });
  const dictionary = useDictionary()
  const [loading, setLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [depsOptions, setDepsOptions] = useState<DepartmentType[]>([])
  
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

  useEffect(() => {
      const fetchDeps = async () => {
        try {
          setLoading(true)
  
          const [dep] = await Promise.all([getDepartments()])
  
          setDepsOptions(dep)
  
        } catch (error) {
          console.error('Failed to fetch Deps', error)
        } finally {
          setLoading(false)
        }
      }
  
      fetchDeps()
    }, [locale])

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
      status : '',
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

  const tabOrder = ['basic', 'company', 'risks', 'signatures']

  const fieldsByTab: Record<string, (keyof SafetyPolicySchema)[]> = {
      basic: [
        'policyNumber',
        'version',
        'effectiveDate',
        'reviewDate',
        'ownerDepartmentId',
        'status',
        'policyPdf',
        
      ],
      company: [
        'companyName',
        'companyLogo',
        'introductionAr',
        'visionAr',
        'objectivesAr',
        'valuesAr',
        'managementCommitmentsAr',
        'rightsAndDutiesAr',
        'communicationMethodsAr'
      ],
      risks: [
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

  const handleTabChange = async (event: SyntheticEvent, newValue: string) => {
    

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

      currentFields.forEach(field => {
        if (errors[field]) {
          console.log(`Field [${field}] has error:`, errors[field].message);
        }
      });
    }
  }


  const handleSaveAndNext = async () => {
    //const isTabValid = true
    const currentFields = fieldsByTab[tabValue]

    const isTabValid = await trigger(currentFields)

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

  const onFinalSubmit = async (data: SafetyPolicySchema) => {
    console.log('Final Data to Server:', data)
    setIsSubmitting(true);

    try {
      const response = await safetyPolicyService.createPolicy(data as any);

      if (response.status === 200 || response.status === 201) {
        console.log('تم حفظ السياسة بالكامل بنجاح!');
        console.log(response.data)
        
        await refetch(); 
        handleClose();
      }
    } catch (error: any) {
      console.error('Error saving policy:', error);
      console.log('حدث خطأ أثناء الحفظ: ' + (error.response?.data?.message || error.message));
    } finally {
      setIsSubmitting(false); 
    }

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
                    <Controller
                      name='ownerDepartmentId'
                      control={control}
                      render={({ field: { onChange, value, ...field }, fieldState }) => {
                        const selectedDepartment = depsOptions.find((dep: DepartmentType) => dep.id === value) || null
        
                        return (
                          <Autocomplete
                            {...field}
                            options={depsOptions}
                            getOptionLabel={option => (locale === 'ar' ? option.nameAr || '' : option.name || '')}
                            isOptionEqualToValue={(option, val) => option.id === val.id}
                            value={selectedDepartment}
                            onChange={(_, newValue) => {
                              onChange(newValue ? newValue.id : '')
                            }}
                            renderInput={params => (
                              <TextField
                                {...params}
                                fullWidth
                                label={dictionary['register'].department}
                                placeholder={locale === 'ar' ? 'اختر القسم' : 'Select department'}
                                error={!!fieldState.error}
                                helperText={fieldState.error?.message}
                                
                              />
                            )}
                          />
                        )
                      }}
                    />
                    <div className='md:col-span-2'>
                      <Controller
                        name='policyPdf'
                        control={control}
                        render={({ field, fieldState }) => (
                          <FileUploader
                            value={field.value}
                            onChange={field.onChange}
                            acceptType='pdf'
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
                                sx={{
                                  '& .MuiFilledInput-root': {
                                    borderRadius: '24px', 
                                  },

                                }}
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
                                sx={{
                                  '& .MuiFilledInput-root': {
                                    borderRadius: '24px', 
                                  },
                                }}
                                label={`${dictionary['module_1'].safetyPolicy.fields[baseName as keyof typeof dictionary.module_1.safetyPolicy.fields]} (English)`}
                                error={!!fieldState.error}
                                helperText={fieldState.error?.message}
                              />
                            )}
                          />
                          <div className='md:col-span-2'>
                          <div className='flex items-center gap-2 mt-2'>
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
                              onClick={() => openPickerFor(baseName)}
                              sx={{ mt: '24px', whiteSpace: 'nowrap' , borderRadius: 1}}
                            >
                              من المكتبة
                            </Button>
                          </div>
                          {attachedFiles[baseName] && (
                            <div className='flex items-center gap-2 mt-1 p-2 rounded bg-[var(--mui-palette-action-hover)]'>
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
                        </div>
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
                              label={dictionary['shared'].DescriptionAr}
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
                              label={dictionary['shared'].DescriptionEn}
                              error={!!fieldState.error}
                              helperText={fieldState.error?.message}
                            />
                          )}
                        />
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
                              sx={{ mt: '24px', whiteSpace: 'nowrap' , borderRadius: 1}}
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
                <Button 
                  type='button' 
                  variant='contained' 
                  onClick={handleSaveAndNext}
                  disabled={isSubmitting} 
                  startIcon={isSubmitting ? <CircularProgress size={20} color="inherit" /> : null}
                >
                  {isSubmitting 
                    ? dictionary['shared']?.Loading || 'جاري الحفظ...' 
                    : (tabValue === 'signatures'
                        ? dictionary['module_1'].safetyPolicy.buttons.savePolicy
                        : dictionary['shared'].next)
                  }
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
    </Dialog>
  )
}

export default SafetyPolicyFormTabs
