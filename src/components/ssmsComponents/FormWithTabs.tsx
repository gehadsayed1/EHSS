'use client'

import type { SyntheticEvent } from 'react'
import { useState } from 'react'

import { Controller, useForm } from 'react-hook-form'
import { Card, CardContent, CardActions, Grid, TextField, Button, Tab, Divider, FormHelperText } from '@mui/material'
import TabContext from '@mui/lab/TabContext'
import TabList from '@mui/lab/TabList'
import TabPanel from '@mui/lab/TabPanel'

import * as v from 'valibot'

import { valibotResolver } from '@hookform/resolvers/valibot'

import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import FileUploader from './FileUploader'
import { useDictionary } from '@/contexts/DictionaryContext'

type SafetyPolicyForm = {
  companyName: string
  companyLogo: File | null
  introduction: string
  vision: string
  goals: string
  values: string
  managementCommitments: string
  rightsAndDuties: string
  riskManagementPlans: string
  riskMatrix: string
  controlSystems: string
  reviewSchedules: string
  safetyRecords: string
  contractRequirements: string
  performanceStandards: string
  trainingSystem: string
  communicationMethods: string
  reportingSystem: string
  ambulanceTeam: string
  policyNumber: string
  policyDate: Date | null
  preparedBy: string
  preparedBySignature: File | null
  safetyManager: string
  safetyManagerSignature: File | null
  owner: string
  ownerSignature: File | null
  officialBody: string
  officialBodySignature: File | null
}

export const SafetyPolicySchema = v.object({
  // المجموعة 1
  companyName: v.pipe(v.string(), v.minLength(1, 'اسم الشركة مطلوب')),
  companyLogo: v.nullable(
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
})

const FormWithTabs = () => {
  const dictionary = useDictionary()

  const [tabValue, setTabValue] = useState('basic')

  const handleTabChange = async (event: SyntheticEvent, newValue: string) => {
    const fieldsByTab: Record<string, (keyof SafetyPolicyForm)[]> = {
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

    const isTabValid = await trigger(currentFields)

    const tabOrder = ['basic', 'risks', 'operations', 'signatures']
    const currentIndex = tabOrder.indexOf(tabValue)
    const nextIndex = tabOrder.indexOf(newValue)

    if (nextIndex <= currentIndex || (await trigger(currentFields))) {
      setTabValue(newValue)
    }
  }

  const {
    control,
    handleSubmit,
    reset,
    trigger,
    formState: { errors }
  } = useForm<SafetyPolicyForm>({
    resolver: valibotResolver(SafetyPolicySchema),
    mode: 'onChange',
    defaultValues: {
      companyName: '',
      companyLogo: null,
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
  })

  const fieldsByTab: Record<string, (keyof SafetyPolicyForm)[]> = {
    basic: ['companyName', 'introduction', 'vision', 'goals', 'values', 'managementCommitments', 'rightsAndDuties'],
    risks: ['riskManagementPlans', 'riskMatrix', 'controlSystems', 'reviewSchedules', 'safetyRecords'],
    operations: [
      'contractRequirements',
      'performanceStandards',
      'trainingSystem',
      'reportingSystem',
      'ambulanceTeam',
      'communicationMethods'
    ],
    signatures: ['policyNumber', 'policyDate', 'preparedBy', 'safetyManager', 'owner', 'officialBody']
  }

  const tabOrder = ['basic', 'risks', 'operations', 'signatures']

  const handleSaveAndNext = async () => {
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

  const onFinalSubmit = (data: SafetyPolicyForm) => {
    console.log('Final Data to Server:', data)
    alert('تم حفظ السياسة بالكامل بنجاح!')
  }

  return (
    <Card sx={{ boxShadow: 0 }}>
      <TabContext value={tabValue}>
        <TabList
          onChange={handleTabChange}
          sx={{
            '& .MuiTab-root': {
              px: 3,
              py: 1.5,
              minHeight: 40,
              textTransform: 'none'
            }
          }}
        >
          <Tab label={dictionary['module_1'].safetyPolicy.tabs.basic} value='basic' />
          <Tab label={dictionary['module_1'].safetyPolicy.tabs.risks} value='risks' />
          <Tab label={dictionary['module_1'].safetyPolicy.tabs.operations} value='operations' />
          <Tab label={dictionary['module_1'].safetyPolicy.tabs.signatures} value='signatures' />
        </TabList>

        <form className='grid grid-cols-1 gap-5 p-6 m-auto flex-1 w-full max-w-[1200px]'>
          <CardContent>
            {/* المجموعة 1: معلومات أساسية */}
            <TabPanel value='basic'>
              <div className='grid grid-cols-1 md:grid-cols-2 gap-5'>
                <Controller
                  name='companyName'
                  control={control}
                  render={({ field, fieldState }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label={dictionary['module_1'].safetyPolicy.fields.companyName}
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                    />
                  )}
                />
                <Controller
                  name='companyLogo'
                  control={control}
                  render={({ field, fieldState }) => (
                    <div className='flex flex-col'>
                      <FileUploader
                        value={field.value}
                        onChange={field.onChange}
                        label={dictionary['module_1'].safetyPolicy.fields.companyLogo}
                        error={fieldState.error?.message}
                      />
                      {fieldState.error && <FormHelperText error>{fieldState.error.message}</FormHelperText>}
                    </div>
                  )}
                />
                {['introduction', 'vision', 'goals', 'values', 'managementCommitments', 'rightsAndDuties'].map(
                  fieldName => (
                    <div key={fieldName} className='md:col-span-2'>
                      <Controller
                        name={fieldName as keyof SafetyPolicyForm}
                        control={control}
                        render={({ field, fieldState }) => (
                          <TextField
                            {...field}
                            fullWidth
                            multiline
                            rows={3}
                            error={!!fieldState.error}
                            helperText={fieldState.error?.message}
                            label={
                              dictionary['module_1'].safetyPolicy.fields[
                                fieldName as keyof (typeof dictionary)['module_1']['safetyPolicy']['fields']
                              ]
                            }
                          />
                        )}
                      />
                    </div>
                  )
                )}
              </div>
            </TabPanel>

            {/* المجموعة 2: المخاطر والخطط */}
            <TabPanel value='risks'>
              <div className='grid grid-cols-1 gap-6'>
                {['riskManagementPlans', 'riskMatrix', 'controlSystems', 'reviewSchedules', 'safetyRecords'].map(
                  fieldName => (
                    <div key={fieldName} className='border p-4 rounded-lg bg-gray-50'>
                      <Controller
                        name={fieldName as keyof SafetyPolicyForm}
                        control={control}
                        render={({ field, fieldState }) => (
                          <TextField
                            {...field}
                            fullWidth
                            multiline
                            rows={2}
                            error={!!fieldState.error}
                            helperText={fieldState.error?.message}
                            label={
                              dictionary['module_1'].safetyPolicy.fields[
                                fieldName as keyof (typeof dictionary)['module_1']['safetyPolicy']['fields']
                              ]
                            }
                            className='mbe-4'
                          />
                        )}
                      />
                      {/* هنا لو حبيت ترفع ملفات لكل حقل بشكل مستقل ستحتاج حقول إضافية في السكيما، حالياً نضع الـ Uploader فقط */}
                      <FileUploader label={dictionary['module_1'].safetyPolicy.fields.uploadFile} acceptType='excel' />
                    </div>
                  )
                )}
              </div>
            </TabPanel>

            {/* المجموعة 3: متطلبات التشغيل */}
            <TabPanel value='operations'>
              <div className='grid grid-cols-1 gap-6'>
                {[
                  'contractRequirements',
                  'performanceStandards',
                  'trainingSystem',
                  'reportingSystem',
                  'ambulanceTeam'
                ].map(fieldName => (
                  <div key={fieldName} className='border p-4 rounded-lg'>
                    <Controller
                      name={fieldName as keyof SafetyPolicyForm}
                      control={control}
                      render={({ field, fieldState }) => (
                        <TextField
                          {...field}
                          fullWidth
                          multiline
                          rows={2}
                          error={!!fieldState.error}
                          helperText={fieldState.error?.message}
                          label={
                            dictionary['module_1'].safetyPolicy.fields[
                              fieldName as keyof (typeof dictionary)['module_1']['safetyPolicy']['fields']
                            ]
                          }
                        />
                      )}
                    />
                    <div className='mt-2'>
                      <FileUploader label={dictionary['module_1'].safetyPolicy.fields.uploadFile} acceptType='excel' />
                    </div>
                  </div>
                ))}
                <Controller
                  name='communicationMethods'
                  control={control}
                  render={({ field, fieldState }) => (
                    <TextField
                      {...field}
                      fullWidth
                      multiline
                      rows={2}
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                      label={dictionary['module_1'].safetyPolicy.fields.communicationMethods}
                    />
                  )}
                />
              </div>
            </TabPanel>

            {/* المجموعة 4: التوقيعات */}
            <TabPanel value='signatures'>
              <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                <Controller
                  name='policyNumber'
                  control={control}
                  render={({ field, fieldState }) => (
                    <TextField
                      {...field}
                      fullWidth
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                      label={dictionary['module_1'].safetyPolicy.fields.policyNumber}
                    />
                  )}
                />
                <Controller
                  name='policyDate'
                  control={control}
                  render={({ field, fieldState }) => (
                    <div className='flex flex-col'>
                      <AppReactDatepicker
                        selected={field.value}
                        onChange={field.onChange}
                        customInput={
                          <TextField
                            fullWidth
                            error={!!fieldState.error}
                            label={dictionary['module_1'].safetyPolicy.fields.policyDate}
                          />
                        }
                      />
                      {fieldState.error && <FormHelperText error>{fieldState.error.message}</FormHelperText>}
                    </div>
                  )}
                />

                {['preparedBy', 'safetyManager', 'owner', 'officialBody'].map(person => (
                  <div key={person} className='p-4 border border-dashed rounded-lg space-y-4'>
                    <Controller
                      name={person as keyof SafetyPolicyForm}
                      control={control}
                      render={({ field, fieldState }) => (
                        <TextField
                          {...field}
                          fullWidth
                          error={!!fieldState.error}
                          helperText={fieldState.error?.message}
                          label={
                            dictionary['module_1'].safetyPolicy.fields[
                              person as keyof (typeof dictionary)['module_1']['safetyPolicy']['fields']
                            ]
                          }
                        />
                      )}
                    />
                    <Controller
                      name={`${person}Signature` as keyof SafetyPolicyForm}
                      control={control}
                      render={({ field, fieldState }) => (
                        <div>
                          <FileUploader
                            onChange={field.onChange}
                            label={`${dictionary['module_1'].safetyPolicy.fields.uploadFile} (${dictionary['module_1'].safetyPolicy.fields[person as keyof (typeof dictionary)['module_1']['safetyPolicy']['fields']]})`}
                          />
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
          <CardActions>
            <Button type='button' variant='contained' onClick={handleSaveAndNext}>
              {tabValue === 'signatures'
                ? dictionary['module_1'].safetyPolicy.buttons.savePolicy
                : dictionary['shared'].next}
            </Button>
            {/* <Button type='submit' variant='contained'>
              {dictionary['module_1'].safetyPolicy.buttons.savePolicy}{' '}
            </Button> */}
            <Button type='button' variant='outlined' color='secondary' onClick={() => reset()}>
              {dictionary['module_1'].safetyPolicy.buttons.reset}{' '}
            </Button>
          </CardActions>
        </form>
      </TabContext>
    </Card>
  )
}

export default FormWithTabs
