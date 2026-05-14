'use client'

import { useEffect, useState } from 'react'

import { useParams } from 'next/navigation'

import {
  Dialog,
  DialogTitle,
  DialogContent,
  Tabs,
  Tab,
  Box,
  Button,
  TextField,
  Stack,
  Checkbox,
  FormControlLabel,
  MenuItem,
  Divider,
  DialogActions,
  Autocomplete,
  CircularProgress
} from '@mui/material'
import Grid from '@mui/material/Grid'

import { useForm, Controller, useWatch } from 'react-hook-form'

import { TabContext, TabList, TabPanel } from '@mui/lab'

import { valibotResolver } from '@hookform/resolvers/valibot'

import { toast } from 'react-toastify'

import { useDictionary } from '@/contexts/DictionaryContext'
import {
  BloodType,
  employeeFormSchema,
  type Employee,
  type employeeFormSchemaType
} from '@/types/smss/companyDataModule/employeeTypes'
import { getDepartments } from '@/services/departmentService'
import type { DepartmentType } from '@/types/smss/module1Types'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { employeesService } from '@/services/(companyDataModule)/EmployeeService'
import { getSites } from '@/services/sitesService'
import { formatDatesForInput } from '../(contracts)/ContractRegisterDialog'

type EmployeesProps = {
  open: boolean
  setOpen: (open: boolean) => void
  employeeData: Employee
  refetch: () => void
}

export default function EmployeeRegisterDialog({ open, setOpen, employeeData, refetch }: EmployeesProps) {
  const params = useParams()

  const { lang: locale } = params

  const [tab, setTab] = useState<'basic' | 'health'>('basic')
  const t = useDictionary().module_1.employees
  const shared = useDictionary().shared
  const schema = employeeFormSchema(t)
  const [options, setOptions] = useState<{ departments: any; sites: any }>({ departments: [], sites: [] })
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const fetchAllOptions = async () => {
      try {
        const [depsRes, sitesRes] = await Promise.all([getDepartments(), getSites()])

        console.log(sitesRes)
        setOptions({
          departments: depsRes || [],
          sites: sitesRes || []
        })
      } catch (error) {
        console.error('Error fetching form options:', error)
      }
    }

    if (open) fetchAllOptions()
  }, [open])

  const {
    control,
    handleSubmit,
    trigger,
    reset,
    setFocus,
    formState: { errors }
  } = useForm<employeeFormSchemaType>({
    resolver: valibotResolver(schema),
    defaultValues: {
      fullName: '',
      fullNameAr: '',
      email: '',
      phoneNumber: '',
      jobTitle: '',
      jobTitleAr: '',
      departmentId: '',
      siteId: '',
      hireDate: '',
      birthDate: '',
      gender: '',
      nationality: '',
      nationalId: '',
      passportNumber: '',
      bloodType: '',
      maritalStatus: '',
      isSafetyEmployee: false,
      healthRecord: {
        hasChronicDiseases: false,
        chronicDiseases: '',
        takesRegularMedication: false,
        medications: '',
        hasPreviousSurgeries: false,
        surgeries: '',
        hasAllergies: false,
        allergies: '',
        hasDisabilities: false,
        disabilities: '',
        hasPreviousWorkInjuries: false,
        workInjuries: '',
        drugTestResult: '',
        drugTestDate: '',
        additionalNotes: ''
      }
    }
  })

  useEffect(() => {
    const fetchAndResetData = async () => {
      if (employeeData && open && employeeData.id) {
        try {
          const healthRecord = await employeesService.getEmployeeHealth(employeeData.id)

          const fullEmployeeData = {
            ...employeeData,
            healthRecord: healthRecord || {}
          }

          const formattedData = formatDatesForInput(fullEmployeeData)

          reset(formattedData)

          console.log('Full Data for Reset:', formattedData, healthRecord)
        } catch (error) {
          console.error('Error fetching health record:', error)

          reset(formatDatesForInput(employeeData))
        }
      }
    }

    fetchAndResetData()
  }, [employeeData, reset, open])
  const healthWatch = useWatch({ control, name: 'healthRecord' })

  type TabType = 'basic' | 'health'
  const tabOrder: TabType[] = ['basic', 'health']

  const fieldsByTab: Record<TabType, string[]> = {
    basic: [
      'fullName',
      'fullNameAr',
      'email',
      'phoneNumber',
      'departmentId',
      'siteId',
      'jobTitle',
      'jobTitleAr',
      'nationalId',
      'birthDate',
      'hireDate',
      'gender'
    ],
    health: [
      'healthRecord.hasChronicDiseases',
      'healthRecord.takesRegularMedication',
      'healthRecord.hasAllergies',
      'healthRecord.hasDisabilities',
      'healthRecord.drugTestResult'
    ]
  }

  const [tabValue, setTabValue] = useState<TabType>('basic')

  const handleSaveAndNext = async (e: any) => {
    if (e) e.preventDefault()
    const currentFields = fieldsByTab[tabValue]

    const isTabValid = await trigger(currentFields as any)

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
      const firstErrorField = currentFields.find(field => {
        const fieldError = field.split('.').reduce((obj: any, key: string) => obj?.[key], errors)

        return Boolean(fieldError)
      })

      if (firstErrorField) {
        const errorData = firstErrorField.split('.').reduce((obj: any, key: string) => obj?.[key], errors)

        console.log(`المشكلة في حقل: ${firstErrorField}`)
        console.log(`رسالة الخطأ:`, errorData?.message)

        setFocus(firstErrorField as any)
      }

      console.log('يوجد أخطاء في التاب الحالية')
    }
  }

  const handleTabChange = async (event: any, newValue: TabType) => {
    const currentIndex = tabOrder.indexOf(tabValue)
    const nextIndex = tabOrder.indexOf(newValue)

    if (nextIndex <= currentIndex) {
      setTabValue(newValue)
    } else {
      const currentFields = fieldsByTab[tabValue]

      const isStepValid = await trigger(currentFields as any)

      if (isStepValid) {
        setTabValue(newValue)
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }

      currentFields.forEach(field => {
        const fieldError = field.split('.').reduce((obj: any, key: string) => obj?.[key], errors)

        if (fieldError) {
          console.log(`Field [${field}] has error:`, fieldError?.message)
        }
      })
    }
  }

  const onFinalSubmit = async (data: Employee) => {
    console.log(data)
    setIsSubmitting(true)

    try {
      const cleanedHealthRecord = {
        ...data.healthRecord,

        drugTestDate: data.healthRecord.drugTestDate === '' ? null : data.healthRecord.drugTestDate,

        drugTestResult: data.healthRecord.drugTestResult === '' ? null : data.healthRecord.drugTestResult
      }

      let finalPayload = {
        ...data,
        healthRecord: cleanedHealthRecord
      }

      console.log('Final finalPayload:', finalPayload)
      let response = null
      let responseHealth = null

      if (employeeData?.id) {
        finalPayload.id = employeeData.id
        response = await employeesService.updateEmployee(employeeData.id, finalPayload as any)
        responseHealth = await employeesService.addEmployeeHealthRecord(
          employeeData.id,
          finalPayload.healthRecord as any
        )
      } else {
        response = await employeesService.createEmployee(finalPayload as any)
      }

      if (response.status === 200 || response.status === 201 || response) {
        console.log('تم حفظ بالكامل بنجاح!')
        console.log(response.data)
        let employeeId = response?.id || response?.data?.id

        if (employeeId) {
          responseHealth = await employeesService.addEmployeeHealthRecord(employeeId, finalPayload.healthRecord as any)
          console.log(responseHealth)
        }

        refetch?.()
        setOpen(false)
        toast.success(shared.messages.success)
      }
    } catch (error: any) {
      console.error('Error saving employee:', error)
      console.log('حدث خطأ أثناء الحفظ: ' + (error.response?.data?.message || error.message))
      toast.error(shared.messages.error + ': ' + (error.response?.data?.message || error.message))
    } finally {
      setIsSubmitting(false)
    }
  }

  const nationalities = [
    { value: 'egyptian', labelAr: 'مصري', labelEn: 'Egyptian' },
    { value: 'saudi', labelAr: 'سعودي', labelEn: 'Saudi' },
    { value: 'emirati', labelAr: 'إماراتي', labelEn: 'Emirati' },
    { value: 'jordanian', labelAr: 'أردني', labelEn: 'Jordanian' },
    { value: 'syrian', labelAr: 'سوري', labelEn: 'Syrian' },
    { value: 'lebanese', labelAr: 'لبناني', labelEn: 'Lebanese' },
    { value: 'moroccan', labelAr: 'مغربي', labelEn: 'Moroccan' }
  ]

  return (
    <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth='md'>
      <DialogTitle className='border-be'>{t.actions.register}</DialogTitle>

      <DialogContent className='p-0'>
        <form>
          <TabContext value={tabValue}>
            {/* رأس التابات */}
            <Box className='border-be px-6'>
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
                aria-label='employee registration tabs'
              >
                <Tab value='basic' label={t.basicInfo} />
                <Tab value='health' label={t.medical_form.title} />
              </TabList>
            </Box>

            {/* محتوى التابة الأولى: البيانات الأساسية */}
            <TabPanel value='basic' className='p-6'>
              <Grid container spacing={5}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name='fullName'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label={t.fields.employeeName + ' (EN)'}
                        error={!!errors.fullName}
                        helperText={errors.fullName?.message}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name='fullNameAr'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label={t.fields.employeeName + ' (AR)'}
                        error={!!errors.fullNameAr}
                        helperText={errors.fullNameAr?.message}
                      />
                    )}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name='email'
                    control={control}
                    render={({ field }) => (
                      <TextField {...field} fullWidth label={t.fields.email} error={!!errors.email} />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name='phoneNumber'
                    control={control}
                    render={({ field }) => <TextField {...field} fullWidth label={t.fields.phoneNumber} />}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name='departmentId'
                    control={control}
                    render={({ field: { onChange, value } }) => {
                      return (
                        <Autocomplete
                          options={options.departments}
                          getOptionLabel={option => (locale === 'ar' ? option.nameAr || '' : option.name || '')}
                          isOptionEqualToValue={(option, val) => option.id === val.id}
                          value={options.departments.find((opt: DepartmentType) => opt.id === value) || null}
                          onChange={(_, newValue) => {
                            onChange(newValue ? newValue.id : '')
                          }}
                          renderInput={params => (
                            <TextField
                              {...params}
                              label={t.fields.department}
                              error={!!errors.departmentId}
                              helperText={errors.departmentId?.message}
                            />
                          )}
                        />
                      )
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name='siteId'
                    control={control}
                    render={({ field: { onChange, value } }) => {
                      const selectedSites = options.sites.find((dep: any) => dep.id === value) || null

                      return (
                        <Autocomplete
                          options={options.sites}
                          getOptionLabel={option => (locale === 'ar' ? option.nameAr || '' : option.name || '')}
                          isOptionEqualToValue={(option, val) => option.id === val.id}
                          value={selectedSites}
                          onChange={(_, newValue) => {
                            onChange(newValue ? newValue.id : '')
                          }}
                          renderInput={params => (
                            <TextField
                              {...params}
                              label={t.fields.SiteID}
                              error={!!errors.siteId}
                              helperText={errors.siteId?.message}
                            />
                          )}
                        />
                      )
                    }}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name='jobTitle'
                    control={control}
                    render={({ field }) => <TextField {...field} fullWidth label={t.fields.jobTitle + ' (EN)'} />}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name='jobTitleAr'
                    control={control}
                    render={({ field }) => <TextField {...field} fullWidth label={t.fields.jobTitle + ' (AR)'} />}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 4 }}>
                  <Controller
                    name='nationalId'
                    control={control}
                    render={({ field }) => <TextField {...field} fullWidth label={t.fields.nationalId} />}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Controller
                    name='birthDate'
                    control={control}
                    render={({ field, fieldState }) => (
                      <AppReactDatepicker
                        selected={field.value ? new Date(field.value) : null}
                        onChange={date => field.onChange(date?.toISOString())}
                        customInput={
                          <TextField
                            fullWidth
                            label={t.fields.birthDate}
                            error={!!fieldState.error}
                            helperText={fieldState.error?.message}
                          />
                        }
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Controller
                    name='gender'
                    control={control}
                    render={({ field }) => (
                      <TextField {...field} select fullWidth label={t.fields.gender}>
                        <MenuItem value='male'>{t.fields.male}</MenuItem>
                        <MenuItem value='female'>{t.fields.female}</MenuItem>
                      </TextField>
                    )}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 4 }}>
                  <Controller
                    name='bloodType'
                    control={control}
                    render={({ field: { onChange, value } }) => {
                      const bloodTypeOptions = Object.values(BloodType).map(type => ({
                        id: type,
                        label: type
                      }))

                      const selectedBloodType = bloodTypeOptions.find(option => option.id === value) || null

                      return (
                        <Autocomplete
                          options={bloodTypeOptions}
                          getOptionLabel={option => option.label}
                          isOptionEqualToValue={(option, val) => option.id === val.id}
                          value={selectedBloodType}
                          onChange={(_, newValue) => {
                            onChange(newValue ? newValue.id : '')
                          }}
                          renderInput={params => (
                            <TextField
                              {...params}
                              label={t.fields.bloodType}
                              error={!!errors.bloodType}
                              helperText={errors.bloodType?.message}
                            />
                          )}
                        />
                      )
                    }}
                  />
                </Grid>
                {/* الحالة الاجتماعية - Marital Status (Select) */}
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Controller
                    name='maritalStatus'
                    control={control}
                    render={({ field: { value, ...fieldProps }, fieldState }) => (
                      <TextField
                        {...fieldProps}
                        value={value ?? ''}
                        select
                        fullWidth
                        label={t.fields.maritalStatus}
                        error={!!fieldState.error}
                        helperText={fieldState.error?.message}
                      >
                        <MenuItem value='single'>{t.fields.single}</MenuItem>
                        <MenuItem value='married'>{t.fields.married}</MenuItem>
                        <MenuItem value='divorced'>{t.fields.divorced}</MenuItem>
                        <MenuItem value='widowed'>{t.fields.widowed}</MenuItem>
                      </TextField>
                    )}
                  />
                </Grid>

                {/* الجنسية - Nationality (Select or Autocomplete) */}
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Controller
                    name='nationality'
                    control={control}
                    render={({ field, fieldState }) => (
                      <TextField
                        {...field}
                        select
                        fullWidth
                        label={t.fields.nationality}
                        error={!!fieldState.error}
                        helperText={fieldState.error?.message}
                      >
                        {nationalities.map(nation => (
                          <MenuItem key={nation.value} value={nation.value}>
                            {locale === 'ar' ? nation.labelAr : nation.labelEn}
                          </MenuItem>
                        ))}
                      </TextField>
                    )}
                  />
                </Grid>

                {/* رقم الجواز - Passport Number (Text Input) */}
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Controller
                    name='passportNumber'
                    control={control}
                    render={({ field, fieldState }) => (
                      <TextField
                        {...field}
                        value={field.value ?? ''}
                        fullWidth
                        label={t.fields.passportNumber}
                        error={!!fieldState.error}
                        helperText={fieldState.error?.message}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Controller
                    name='hireDate'
                    control={control}
                    render={({ field, fieldState }) => (
                      <AppReactDatepicker
                        selected={field.value ? new Date(field.value) : null}
                        onChange={date => field.onChange(date?.toISOString())}
                        customInput={
                          <TextField
                            fullWidth
                            label={t.fields.hiringDate}
                            error={!!fieldState.error}
                            helperText={fieldState.error?.message}
                          />
                        }
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ lg: 12, sm: 4 }}>
                  <Controller
                    name='isSafetyEmployee'
                    control={control}
                    render={({ field }) => (
                      <FormControlLabel
                        sx={{ mt: 1 }}
                        control={<Checkbox checked={!!field.value} onChange={e => field.onChange(e.target.checked)} />}
                        label={t.safetyEmployee}
                      />
                    )}
                  />
                </Grid>
              </Grid>
            </TabPanel>

            {/* محتوى التابة الثانية: السجل الصحي */}
            <TabPanel value='health' className='p-6'>
              <Grid container spacing={5}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name='healthRecord.hasChronicDiseases'
                    control={control}
                    render={({ field }) => (
                      <FormControlLabel
                        control={
                          <Checkbox
                            {...field}
                            checked={!!field.value}
                            onChange={e => field.onChange(e.target.checked)}
                          />
                        }
                        label={t.medical_form.chronic_question}
                      />
                    )}
                  />
                  {healthWatch?.hasChronicDiseases && (
                    <Controller
                      name='healthRecord.chronicDiseases'
                      control={control}
                      render={({ field }) => (
                        <TextField {...field} sx={{ mt: 2 }} fullWidth multiline rows={2} label={t.fields.details} />
                      )}
                    />
                  )}
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name='healthRecord.takesRegularMedication'
                    control={control}
                    render={({ field }) => (
                      <FormControlLabel
                        control={
                          <Checkbox
                            {...field}
                            checked={!!field.value}
                            onChange={e => field.onChange(e.target.checked)}
                          />
                        }
                        label={t.medical_form.medication_question}
                      />
                    )}
                  />
                  {healthWatch?.takesRegularMedication && (
                    <Controller
                      name='healthRecord.medications'
                      control={control}
                      render={({ field }) => (
                        <TextField {...field} sx={{ mt: 2 }} fullWidth multiline rows={2} label={t.fields.medDetails} />
                      )}
                    />
                  )}
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name='healthRecord.hasPreviousSurgeries'
                    control={control}
                    render={({ field }) => (
                      <FormControlLabel
                        control={
                          <Checkbox
                            {...field}
                            checked={!!field.value}
                            onChange={e => field.onChange(e.target.checked)}
                          />
                        }
                        label={t.medical_form.previousSurguries}
                      />
                    )}
                  />
                  {healthWatch?.hasPreviousSurgeries && (
                    <Controller
                      name='healthRecord.surgeries'
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          sx={{ mt: 2 }}
                          fullWidth
                          multiline
                          rows={2}
                          label={t.fields.previousSurguriesDetails}
                        />
                      )}
                    />
                  )}
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <Divider />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name='healthRecord.hasAllergies'
                    control={control}
                    render={({ field }) => (
                      <FormControlLabel
                        control={
                          <Checkbox
                            {...field}
                            checked={!!field.value}
                            onChange={e => field.onChange(e.target.checked)}
                          />
                        }
                        label={t.medical_form.allergies_question}
                      />
                    )}
                  />
                  {healthWatch?.hasAllergies && (
                    <Controller
                      name='healthRecord.allergies'
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          sx={{ mt: 2 }}
                          multiline
                          rows={2}
                          fullWidth
                          label={t.fields.allergyDetails}
                        />
                      )}
                    />
                  )}
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name='healthRecord.hasDisabilities'
                    control={control}
                    render={({ field }) => (
                      <FormControlLabel
                        control={
                          <Checkbox
                            {...field}
                            checked={!!field.value}
                            onChange={e => field.onChange(e.target.checked)}
                          />
                        }
                        label={t.medical_form.disabilities_question}
                      />
                    )}
                  />
                  {healthWatch?.hasDisabilities && (
                    <Controller
                      name='healthRecord.disabilities'
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          sx={{ mt: 2 }}
                          multiline
                          rows={2}
                          fullWidth
                          label={t.fields.DisabilityDetails}
                        />
                      )}
                    />
                  )}
                </Grid>

                <Grid size={{ xs: 12, sm: 12 }}>
                  <Controller
                    name='healthRecord.hasPreviousWorkInjuries'
                    control={control}
                    render={({ field }) => (
                      <FormControlLabel
                        control={
                          <Checkbox
                            {...field}
                            checked={!!field.value}
                            onChange={e => field.onChange(e.target.checked)}
                          />
                        }
                        label={t.medical_form.previousWorkInjuries}
                      />
                    )}
                  />
                  {healthWatch?.hasPreviousWorkInjuries && (
                    <Controller
                      name='healthRecord.workInjuries'
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          sx={{ mt: 2 }}
                          fullWidth
                          multiline
                          rows={2}
                          label={t.fields.previousWorkInjuriesDetails}
                        />
                      )}
                    />
                  )}
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <Divider />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name='healthRecord.drugTestResult'
                    control={control}
                    render={({ field }) => (
                      <TextField {...field} select value={field.value ?? ''} fullWidth label={t.fields.drugTest}>
                        <MenuItem value='negative'>{t.health.negative}</MenuItem>
                        <MenuItem value='positive'>{t.health.positive}</MenuItem>
                      </TextField>
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name='healthRecord.drugTestDate'
                    control={control}
                    render={({ field, fieldState }) => (
                      <AppReactDatepicker
                        selected={field.value ? new Date(field.value) : null}
                        onChange={date => field.onChange(date?.toISOString())}
                        customInput={
                          <TextField
                            fullWidth
                            label={t.fields.drugTestDate}
                            error={!!fieldState.error}
                            helperText={fieldState.error?.message}
                          />
                        }
                      />
                    )}
                  />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <Controller
                    name='healthRecord.additionalNotes'
                    control={control}
                    render={({ field }) => (
                      <TextField {...field} fullWidth multiline rows={3} label={t.fields.additionalNotes} />
                    )}
                  />
                </Grid>
              </Grid>
            </TabPanel>
          </TabContext>

          {/* ACTIONS */}
          <DialogActions className='p-6 pt-0'>
            <Button variant='outlined' color='secondary' type='button' onClick={() => setOpen(false)}>
              {shared?.Cancel || 'Cancel'}
            </Button>

            {tabValue === 'basic' ? (
              <Button variant='contained' type='button' onClick={handleSaveAndNext}>
                {shared?.next || 'Next'}
              </Button>
            ) : (
              <Button
                variant='contained'
                color='primary'
                type='submit'
                onClick={handleSaveAndNext}
                disabled={isSubmitting}
                startIcon={isSubmitting ? <CircularProgress size={20} color='inherit' /> : null}
              >
                {t.actions.save}
              </Button>
            )}
          </DialogActions>
        </form>
      </DialogContent>
    </Dialog>
  )
}
