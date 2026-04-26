'use client'

import { useState } from 'react'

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
  DialogActions
} from '@mui/material'
import Grid from '@mui/material/Grid'

import { useForm, Controller, useWatch } from 'react-hook-form'

import { TabContext, TabList, TabPanel } from '@mui/lab'

import { valibotResolver } from '@hookform/resolvers/valibot'

import { useDictionary } from '@/contexts/DictionaryContext'
import {
  employeeFormSchema,
  type Employee,
  type employeeFormSchemaType
} from '@/types/smss/companyDataModule/employeeTypes'

type EmployeesProps = {
  open: boolean
  setOpen: (open: boolean) => void
}

export default function EmployeeRegisterDialog({ open, setOpen }: EmployeesProps) {
  const [tab, setTab] = useState<'basic' | 'health'>('basic')
  const t = useDictionary().module_1.employees
  const shared = useDictionary().shared
  const schema = employeeFormSchema(t)

  const {
    control,
    handleSubmit,
    trigger,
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

  const handleSaveAndNext = async () => {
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

    // 👈 رجوع لورا بدون validation
    if (nextIndex <= currentIndex) {
      setTabValue(newValue)
    } else {
      const currentFields = fieldsByTab[tabValue]

      const isStepValid = await trigger(currentFields as any)

      if (isStepValid) {
        setTabValue(newValue)
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }

      // 👇 اطبع الأخطاء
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
  }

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
                      />
                    )}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name='email'
                    control={control}
                    render={({ field }) => <TextField {...field} fullWidth label='Email' error={!!errors.email} />}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name='phoneNumber'
                    control={control}
                    render={({ field }) => <TextField {...field} fullWidth label='Phone Number' />}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name='departmentId'
                    control={control}
                    render={({ field }) => (
                      <TextField {...field} select fullWidth label={t.fields.department} error={!!errors.departmentId}>
                        {Object.entries(t.departments).map(([key, val]) => (
                          <MenuItem key={key} value={key}>
                            {val as string}
                          </MenuItem>
                        ))}
                      </TextField>
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name='siteId'
                    control={control}
                    render={({ field }) => <TextField {...field} fullWidth label='Site ID' error={!!errors.siteId} />}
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
                    render={({ field }) => (
                      <TextField {...field} fullWidth label={t.fields.jobTitle + ' (AR)'} dir='rtl' />
                    )}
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
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        type='date'
                        InputLabelProps={{ shrink: true }}
                        label={t.fields.birthDate}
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
                        <MenuItem value='male'>Male</MenuItem>
                        <MenuItem value='female'>Female</MenuItem>
                      </TextField>
                    )}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 4 }}>
                  <Controller
                    name='bloodType'
                    control={control}
                    render={({ field }) => <TextField {...field} fullWidth label={t.fields.bloodType} />}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Controller
                    name='hireDate'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        type='date'
                        InputLabelProps={{ shrink: true }}
                        label={t.fields.hiringDate}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <Controller
                    name='isSafetyEmployee'
                    control={control}
                    render={({ field }) => (
                      <FormControlLabel
                        sx={{ mt: 1 }}
                        control={<Checkbox checked={field.value} onChange={e => field.onChange(e.target.checked)} />}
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
                        control={<Checkbox checked={field.value} onChange={e => field.onChange(e.target.checked)} />}
                        label={t.medical_form.chronic_question}
                      />
                    )}
                  />
                  {healthWatch.hasChronicDiseases && (
                    <Controller
                      name='healthRecord.chronicDiseases'
                      control={control}
                      render={({ field }) => (
                        <TextField {...field} sx={{ mt: 2 }} fullWidth multiline rows={2} label='Details' />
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
                        control={<Checkbox checked={field.value} onChange={e => field.onChange(e.target.checked)} />}
                        label={t.medical_form.medication_question}
                      />
                    )}
                  />
                  {healthWatch.takesRegularMedication && (
                    <Controller
                      name='healthRecord.medications'
                      control={control}
                      render={({ field }) => (
                        <TextField {...field} sx={{ mt: 2 }} fullWidth multiline rows={2} label='Medication Details' />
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
                        control={<Checkbox checked={field.value} onChange={e => field.onChange(e.target.checked)} />}
                        label={t.medical_form.allergies_question}
                      />
                    )}
                  />
                  {healthWatch.hasAllergies && (
                    <Controller
                      name='healthRecord.allergies'
                      control={control}
                      render={({ field }) => <TextField {...field} sx={{ mt: 2 }} fullWidth label='Allergy Details' />}
                    />
                  )}
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name='healthRecord.hasDisabilities'
                    control={control}
                    render={({ field }) => (
                      <FormControlLabel
                        control={<Checkbox checked={field.value} onChange={e => field.onChange(e.target.checked)} />}
                        label={t.medical_form.disabilities_question}
                      />
                    )}
                  />
                  {healthWatch.hasDisabilities && (
                    <Controller
                      name='healthRecord.disabilities'
                      control={control}
                      render={({ field }) => (
                        <TextField {...field} sx={{ mt: 2 }} fullWidth label='Disability Details' />
                      )}
                    />
                  )}
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Controller
                    name='healthRecord.drugTestResult'
                    control={control}
                    render={({ field }) => (
                      <TextField {...field} select fullWidth label={t.fields.drugTest}>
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
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        type='date'
                        InputLabelProps={{ shrink: true }}
                        label='Drug Test Date'
                      />
                    )}
                  />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <Controller
                    name='healthRecord.additionalNotes'
                    control={control}
                    render={({ field }) => (
                      <TextField {...field} fullWidth multiline rows={3} label='Additional Notes' />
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

            {tab === 'basic' ? (
              <Button variant='contained' type='button' onClick={() => handleSaveAndNext()}>
                {shared?.next || 'Next'}
              </Button>
            ) : (
              <Button variant='contained' color='primary' type='submit' onClick={handleSaveAndNext}>
                {t.actions.save}
              </Button>
            )}
          </DialogActions>
        </form>
      </DialogContent>
    </Dialog>
  )
}
