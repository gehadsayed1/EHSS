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

import { valibotResolver } from '@hookform/resolvers/valibot'

import { Shield } from 'lucide-react'

import { toast } from 'react-toastify'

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
import type { SafetyPolicySchema } from '@/types/smss/companyDataModule/safetyPolicyTypes'
import { SafetyPolicySchemaFn } from '@/types/smss/companyDataModule/safetyPolicyTypes'
import { getRoles } from '@/services/rolesService'
import GlobalFileUploader from '../GlobalFileUploader'

type SafetyPolicyFormTabsProps = {
  open: boolean
  setOpen: (open: boolean) => void
  mode?: 'edit' | 'view'
  refetch: () => void
  depsOptions: DepartmentType[]
  rolesOptions: any
  policyId: string
}

const SafetyPolicyFormTabs = ({
  open,
  setOpen,
  refetch,
  policyId,
  depsOptions,
  rolesOptions,
  mode = 'edit'
}: SafetyPolicyFormTabsProps) => {
  const isView = mode === 'view'
  const params = useParams()

  const { lang: locale } = params

  const dictionary = useDictionary()
  const [loading, setLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [policy, setPolicy] = useState<SafetyPolicySchema | null>(null)

  const [tabValue, setTabValue] = useState('basic')

  // Library Picker state
  const [pickerOpen, setPickerOpen] = useState(false)
  const [pickerTarget, setPickerTarget] = useState<string>('')
  const [attachedFiles, setAttachedFiles] = useState<any>({})
  const [attachments, setAttachments] = useState<any>({})

  const openPickerFor = (fieldKey: string) => {
    setPickerTarget(fieldKey)
    setPickerOpen(true)
  }

  const handlePickerSelect = (item: LibraryDocument | any) => {
    setAttachedFiles((prev: any) => ({ ...prev, [pickerTarget]: item }))

    /* setValue(`attachments.${pickerTarget}` as any, null) */
    setValue(`attachments.${pickerTarget}` as any, item.fileUrl, {
      shouldValidate: true,
      shouldDirty: true
    })
    console.log(attachments)
  }

  const handleClose = () => {
    setOpen(false)
  }

  const schema = SafetyPolicySchemaFn(dictionary.module_1.safetyPolicy)

  const {
    control,
    handleSubmit,
    getValues,
    setValue,
    setFocus,
    reset,
    watch,
    trigger,
    formState: { errors }
  } = useForm<SafetyPolicySchema>({
    resolver: valibotResolver(schema),
    mode: 'onChange',
    defaultValues: {
      policyNumber: `POL-${new Date().getFullYear()}-001`,
      version: '1.0.0',
      companyName: '',
      companyLogo: undefined,
      effectiveDate: new Date().toISOString(),
      status: '',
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
        { approverTitle: 'PreparedBy', approverName: '' },
        { approverTitle: 'SafetyManager', approverName: '' },
        { approverTitle: 'Owner', approverName: '' },
        { approverTitle: 'OfficialBody', approverName: '' }
      ]
    }
  })

  const sectionMapping: Record<number, string> = {
    2: 'introduction',
    3: 'vision',
    4: 'objectives',
    5: 'values',
    6: 'managementCommitments',
    7: 'rightsAndDuties',
    8: 'riskManagementPlans',
    9: 'riskMatrix',
    10: 'controlSystems',
    11: 'auditSchedules',
    12: 'safetyRecords',
    13: 'contractRequirements',
    14: 'performanceCriteria',
    15: 'trainingSystem',
    16: 'communicationMethods',
    17: 'reportingSystem',
    18: 'firstAidTeam'
  }

  const toCamelCase = (str: string) => {
    return str
      .toLowerCase()
      .replace(/[^a-zA-Z0-9 ]/g, '')
      .replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) => (index === 0 ? word.toLowerCase() : word.toUpperCase()))
      .replace(/\s+/g, '')
  }

  const formatAttachmentUrl = (path: any) => {
    if (!path) return ''

    if (typeof path === 'string' && path.startsWith('[')) {
      try {
        const parsed = JSON.parse(path)

        return Array.isArray(parsed) ? parsed[0] : path
      } catch (e) {
        console.error('Error parsing attachment path:', e)

        return path
      }
    }

    return path
  }

  let sectionsData: any = {}

  useEffect(() => {
    const fetchPolicy = async (id: string) => {
      try {
        const policyResponse = await safetyPolicyService.getPolicyById(id)

        if (policyResponse && policyResponse.data) {
          const incomingData = policyResponse.data
          const incomingDataSections = policyResponse.data.sections
          const currentValues = getValues() as any

          if (Array.isArray(incomingDataSections)) {
            incomingDataSections.forEach((section: any) => {
              const dynamicKey = toCamelCase(section.title)

              if (section.sectionNumber) {
                sectionsData[dynamicKey] = section.content || ''
                sectionsData[`${dynamicKey}Ar`] = section.contentAr || ''
                sectionsData[`attachments.${dynamicKey}`] =
                  (section.attachments &&
                    `${formatAttachmentUrl(section.attachments)?.startsWith('https') ? '' : process.env.NEXT_PUBLIC_DATABASE_URL}${formatAttachmentUrl(section.attachments)}`) ||
                  ''
                sectionsData[`${dynamicKey}.id`] = section.id || ''

                //console.log(`attachments.${dynamicKey}`, section.attachments)
              }

              if (section.sectionNumber === 19) {
                sectionsData['effectiveDate'] = section.content
                  ? new Date(section.content).toISOString().split('T')[0]
                  : ''
              }
            })
            console.log('Processed Sections Data:', sectionsData)
          }

          setPolicy(policyResponse.data)

          //console.log(policyResponse.data)
          const titlesOrder = ['preparedBy', 'safetyManager', 'owner', 'officialBody']

          const defaultValues = {
            type: 'standard',
            status: '',
            approvals: titlesOrder.map(title => ({
              approverName: '',
              approverRole: '',
              approverTitle: title,
              signatureImageBase64: ''
            }))
          }

          const serverApprovals = incomingData.approvals || []

          let formattedApprovals = []

          if (serverApprovals.length > 0) {
            formattedApprovals = serverApprovals.map((item: any) => ({
              approverName: item.approverName || '',
              approverRole: item.approverRole || '',
              approverRoleAr: item.approverRoleAr || '',
              approverTitle: item.approverTitle || '',

              signatureImageUrl: `${process.env.NEXT_PUBLIC_DATABASE_URL}${item.signatureImageUrl}` || '',

              signatureImageBase64: ''
            }))
          } else {
            const titlesOrder = ['preparedBy', 'safetyManager', 'owner', 'officialBody']

            formattedApprovals = titlesOrder.map(title => ({
              approverName: '',
              approverRole: '',
              approverTitle: title,
              signatureImageBase64: ''
            }))
          }

          const cleanIncomingData = Object.entries(incomingData).reduce((acc, [key, value]) => {
            const isDateKey = key.toLowerCase().includes('date')

            if (isDateKey && value) {
              acc[key] = new Date(value as string).toISOString().split('T')[0]

              return acc
            }

            if (key === 'pdfUrl') {
              acc[key] = value || currentValues[key] || ''

              return acc
            }

            if (key === 'approvals' && Array.isArray(value)) {
              acc[key] = titlesOrder.map((title, index) => {
                const serverItem = value[index] || {}
                const currentItem = currentValues?.approvals?.[index] || {}

                return {
                  approverName: serverItem.approverName ?? currentItem.approverName ?? '',
                  approverRole: serverItem.approverRole ?? currentItem.approverRole ?? '',
                  approverTitle: serverItem.approverTitle ?? title,
                  signatureImageBase64: serverItem.signatureImageBase64 ?? currentItem.signatureImageBase64 ?? ''
                }
              })

              return acc
            }

            const isEmpty = value === null || value === undefined || value === ''

            acc[key] = isEmpty ? (currentValues[key] ?? '') : value

            return acc
          }, {} as any)

          reset(
            {
              ...defaultValues,
              ...currentValues,
              ...sectionsData,
              ...cleanIncomingData,
              approvals: formattedApprovals
            },
            {
              keepDefaultValues: true,
              keepErrors: true
            }
          )

          //console.log('policy', policyId)
          //console.log('policy', policyResponse.data)
        }
      } catch (error) {
        console.error('Failed to fetch policy', error)
      }
    }

    if (policyId && open) {
      fetchPolicy(policyId)
    }
  }, [open, policyId, reset, getValues])
  const tabOrder = ['basic', 'company', 'risks', 'signatures']

  const fieldsByTab: Record<string, (keyof SafetyPolicySchema)[]> = {
    basic: ['policyNumber', 'version', 'effectiveDate', 'reviewDate', 'ownerDepartmentId', 'status', 'pdfUrl'],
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
          console.log(`Field [${field}] has error:`, errors[field].message)
        }
      })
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
      const firstErrorField = currentFields.find(field => errors[field])

      if (firstErrorField) {
        const errorData = errors[firstErrorField]

        if (Array.isArray(errorData)) {
          const firstIndex = errorData.findIndex(indexError => indexError !== undefined)

          if (firstIndex !== -1) {
            const subFieldsWithErrors = Object.keys(errorData[firstIndex])
            const firstSubField = subFieldsWithErrors[0]

            const fullPath = `${firstErrorField}.${firstIndex}.${firstSubField}`

            console.log(`المشكلة في حقل فرعي: ${fullPath}`)
            console.log(`رسالة الخطأ:`, errorData[firstIndex][firstSubField]?.message)

            setFocus(fullPath as any)
          }
        } else {
          console.log(`المشكلة في حقل: ${firstErrorField}`)
          console.log(`رسالة الخطأ:`, errorData?.message)
          setFocus(firstErrorField as any)
        }
      }

      console.log('يوجد أخطاء في التاب الحالية')
    }
  }

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()

      reader.readAsDataURL(file)
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = error => reject(error)
    })
  }

  const onFinalSubmit = async (data: SafetyPolicySchema) => {
    console.log('Final Data to Server:', data)

    const processedApprovals = data.approvals?.map((approval, index) => {
      return {
        ...approval,
        approvedAt: new Date().toISOString(),
        displayOrder: String(index + 1)
      }
    })

    setIsSubmitting(true)

    try {
      let finalPayload = {
        ...data,
        pdfUrl: '',
        id: policyId ?? '',
        approvals: processedApprovals
      }

      console.log('Final finalPayload:', finalPayload)
      let response = null

      if (policyId) {
        finalPayload.id = policyId
        response = await safetyPolicyService.updatePolicy(policyId, finalPayload as any)
      } else {
        response = await safetyPolicyService.createPolicy(finalPayload as any)
      }

      if (response.status === 200 || response.status === 201) {
        console.log('تم حفظ السياسة بالكامل بنجاح!')
        console.log(response.data)

        if ((response.data.id || policyId) && data.pdfUrl && data.pdfUrl instanceof File) {
          let policyIdToSent = response.data.id ?? policyId
          const PolicyFormData = new FormData()

          PolicyFormData.append('policyId', policyIdToSent)

          PolicyFormData.append('policyFile', data.pdfUrl)
          console.log(Object.fromEntries(PolicyFormData.entries()))
          await safetyPolicyService.uploadPolicyPdf(policyIdToSent, PolicyFormData)
          console.log('Policy created and Pdf uploaded successfully!')
        }

        /** UPLOAD FILE ATTACHMENTS **/
        if (finalPayload?.attachments) {
          console.log('attachment')

          const uploadPromises = Object.entries(finalPayload.attachments).map(async ([sectionName, value]) => {
            const sectionId = getValues(`${sectionName}.id` as any)

            if (!sectionId) return { sectionName, status: 'skipped' }

            try {
              if (value instanceof File) {
                const formData = new FormData()

                formData.append('file', value)
                await safetyPolicyService.uploadSectionFile(sectionId, formData)
              } else if (typeof value === 'string' && value.trim() !== '') {
                await safetyPolicyService.updateSection(sectionId, { sectionId: sectionId, attachments: value })
              } else if (!value) {
                await safetyPolicyService.updateSection(sectionId, { sectionId: sectionId, attachments: '' })
              }

              return { sectionName, status: 'fulfilled' }
            } catch (error) {
              return { sectionName, status: 'rejected', error }
            }
          })

          try {
            const results = await Promise.all(uploadPromises)

            const failedSections = results.filter(res => res.status === 'rejected').map(res => res.sectionName)

            if (failedSections.length > 0) {
              const sectionNamesStr = failedSections.join(', ')

              const errorMessage =
                locale === 'ar'
                  ? `خطأ في رفع ملفات: ${sectionNamesStr}`
                  : `Error uploading files for: ${sectionNamesStr}`

              toast.error(errorMessage)
              console.error(
                'Failed sections details:',
                results.filter(res => res.status === 'rejected')
              )
            } else {
              toast.success(locale === 'ar' ? 'تم رفع كل الملفات بنجاح' : 'All Files Uploaded Successfully')
            }
          } catch (globalErr) {
            console.error('Unexpected error:', globalErr)
          }
        }

        toast.success(dictionary.shared.messages.success)
        refetch()
        handleClose()
      }
    } catch (error: any) {
      toast.success(dictionary.shared.messages.error + ': ' + (error.response?.data?.message || error.message))

      console.error('Error saving policy:', error)
      console.log('حدث خطأ أثناء الحفظ: ' + (error.response?.data?.message || error.message))
    } finally {
      setIsSubmitting(false)
    }
  }

  useEffect(() => {
    if (!open) {
      const defaultValues = { type: 'standard', status: '' }

      reset(
        {
          ...defaultValues
        },
        {
          keepDefaultValues: true
        }
      )
    }
  }, [open, reset])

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
                          <MenuItem value='Draft'>{dictionary['module_1'].safetyPolicy.statusDraft}</MenuItem>
                          <MenuItem value='Active'>{dictionary['module_1'].safetyPolicy.statusActive}</MenuItem>
                        </TextField>
                      )}
                    />
                    <Controller
                      name='ownerDepartmentId'
                      control={control}
                      render={({ field: { onChange, value, ...field }, fieldState }) => {
                        const selectedDepartment = depsOptions?.find((dep: DepartmentType) => dep.id === value) || null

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
                        name='pdfUrl'
                        key='pdf-uploader-field'
                        control={control}
                        render={({ field, fieldState }) => {
                          const currentValue = field.value ?? getValues('pdfUrl')

                          const displayValue =
                            typeof currentValue === 'string' &&
                            currentValue !== '' &&
                            currentValue.startsWith('http') === false
                              ? `${process.env.NEXT_PUBLIC_DATABASE_URL}${currentValue}`
                              : currentValue

                          return (
                            <GlobalFileUploader
                              value={displayValue}
                              onChange={field.onChange}
                              acceptType='pdf'
                              label={dictionary['module_1'].safetyPolicy.policyPdf}
                              error={fieldState.error?.message}
                            />
                          )
                        }}
                      />
                    </div>
                  </div>
                </TabPanel>

                <TabPanel value='company'>
                  <div className='grid grid-cols-1 gap-5'>
                    {/* <div className='grid grid-cols-1 md:grid-cols-2 gap-5'>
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
                    </div> */}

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
                                    borderRadius: '24px'
                                  }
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
                                    borderRadius: '24px'
                                  }
                                }}
                                label={`${dictionary['module_1'].safetyPolicy.fields[baseName as keyof typeof dictionary.module_1.safetyPolicy.fields]} (English)`}
                                error={!!fieldState.error}
                                helperText={fieldState.error?.message}
                              />
                            )}
                          />
                          <div className='md:col-span-2'>
                            <div className='flex items-center  gap-2 mt-2'>
                              <div className='flex-1'>
                                <Controller
                                  name={`attachments.${baseName}` as any}
                                  control={control}
                                  render={({ field }) => (
                                    <GlobalFileUploader
                                      value={
                                        attachedFiles[baseName]
                                          ? `${(attachedFiles[baseName].fileUrl.startsWith('http') ? '' : process.env.NEXT_PUBLIC_DATABASE_URL) + attachedFiles[baseName].fileUrl}`
                                          : field.value
                                      }
                                      onChange={newFile => {
                                        field.onChange(newFile)

                                        if (attachedFiles[baseName]) {
                                          setAttachedFiles((prev: any) => {
                                            const next = { ...prev }

                                            delete next[baseName]

                                            return next
                                          })
                                        }
                                      }}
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
                                sx={{ mt: '24px', whiteSpace: 'nowrap', borderRadius: 1 }}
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
                                    setAttachedFiles((prev: any) => {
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
                                name={`attachments.${baseName}` as any}
                                control={control}
                                render={({ field }) => (
                                  <GlobalFileUploader
                                    value={attachedFiles[baseName] ? attachedFiles[baseName].fileUrl : field.value}
                                    onChange={newFile => {
                                      field.onChange(newFile)

                                      if (attachedFiles[baseName]) {
                                        setAttachedFiles((prev: any) => {
                                          const next = { ...prev }

                                          delete next[baseName]

                                          return next
                                        })
                                      }
                                    }}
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
                              sx={{ mt: '24px', whiteSpace: 'nowrap', borderRadius: 1 }}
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
                                  setAttachedFiles((prev: any) => {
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
                    {['preparedBy', 'safetyManager', 'owner', 'officialBody'].map((key, index) => (
                      <div key={key} className='p-4 border border-dashed rounded-lg space-y-4'>
                        {/* عنوان القسم مستخرج من القاموس */}
                        <Typography variant='h6' color='primary' className='mb-2'>
                          {
                            dictionary['module_1'].safetyPolicy.fields[
                              key as keyof typeof dictionary.module_1.safetyPolicy.fields
                            ]
                          }
                        </Typography>

                        {/* حقل الاسم */}
                        <Controller
                          name={`approvals.${index}.approverName` as any}
                          control={control}
                          render={({ field, fieldState }) => (
                            <TextField
                              {...field}
                              fullWidth
                              label={dictionary['module_1'].safetyPolicy.approverName}
                              error={!!fieldState.error}
                              helperText={fieldState.error?.message}
                            />
                          )}
                        />

                        <Controller
                          name={`approvals.${index}.approverRole` as any}
                          control={control}
                          render={({ field, fieldState }) => (
                            <Autocomplete
                              fullWidth
                              options={rolesOptions || []}
                              getOptionLabel={option => (typeof option === 'string' ? option : option.name || '')}
                              value={rolesOptions.find((r: any) => r.name === field.value) || field.value || null}
                              freeSolo
                              renderOption={(props, option) => (
                                <li {...props} key={option.id || option.name}>
                                  {option.name}
                                </li>
                              )}
                              onChange={(_, data) => {
                                const role = typeof data === 'string' ? { name: data } : data

                                if (role.name) field.onChange(role.name)
                                setValue(`approvals.${index}.approverRoleAr`, role.name, { shouldValidate: true })
                              }}
                              renderInput={params => (
                                <TextField
                                  {...params}
                                  label={dictionary['module_1'].safetyPolicy.chooseJob}
                                  error={!!fieldState.error}
                                  helperText={fieldState.error?.message}
                                />
                              )}
                            />
                          )}
                        />

                        {/* حقل التوقيع */}
                        <Controller
                          name={`approvals.${index}.signatureImageBase64` as any}
                          control={control}
                          render={({ field, fieldState }) => {
                            const existingImageUrl = watch(`approvals.${index}.signatureImageUrl` as any)

                            return (
                              <div className='space-y-2'>
                                <Typography variant='caption' sx={{ mb: 1, display: 'block' }}>
                                  {dictionary['module_1'].safetyPolicy.signature}
                                </Typography>

                                {existingImageUrl && (
                                  <div className='mb-2 p-2 border rounded bg-gray-50'>
                                    <Typography variant='overline'>
                                      {dictionary['module_1'].safetyPolicy.currentSignature}:
                                    </Typography>
                                    <img
                                      src={existingImageUrl}
                                      alt='Current Signature'
                                      style={{ maxHeight: '100px', display: 'block' }}
                                    />
                                  </div>
                                )}

                                <SignaturePadField
                                  value={field.value}
                                  onChange={data => {
                                    field.onChange(data)
                                    setValue(`approvals.${index}.biometricData` as any, data)
                                  }}
                                />

                                {fieldState.error && <FormHelperText error>{fieldState.error.message}</FormHelperText>}
                              </div>
                            )
                          }}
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
                  startIcon={isSubmitting ? <CircularProgress size={20} color='inherit' /> : null}
                >
                  {isSubmitting
                    ? dictionary['shared']?.Loading || 'جاري الحفظ...'
                    : tabValue === 'signatures'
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
    </Dialog>
  )
}

export default SafetyPolicyFormTabs
