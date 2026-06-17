'use client'

import { useEffect, useMemo, useState } from 'react'

import { useParams } from 'next/navigation'

import type * as v from 'valibot'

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
  CircularProgress,
  Typography,
  InputAdornment,
  IconButton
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
  formUserConfig,
  type Employee,
  type employeeFormSchemaType
} from '@/types/smss/companyDataModule/employeeTypes'
import { getDepartments } from '@/services/departmentService'
import type { DepartmentType } from '@/types/smss/module1Types'
import AppReactDatepicker from '@/libs/styles/AppReactDatepicker'
import { employeesService } from '@/services/(companyDataModule)/EmployeeService'
import { getSites } from '@/services/sitesService'
import { formatDatesForInput } from '../(contracts)/ContractRegisterDialog'
import { getUsersPaged, getUserWithId } from '@/services/userService'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { GlobalConfirmationDialog } from '../GlobalConfirmationDialog'

type EmployeesUserProps = {
  open: boolean
  setOpen: (open: boolean) => void
  employeeData: Employee
  refetch: () => void
}

export default function EmployeeUserSettingsDialog({ open, setOpen, employeeData, refetch }: EmployeesUserProps) {
  const params = useParams()

  const { lang: locale } = params

  const t = useDictionary().module_1.employees.userSettings
  const tEmployee = useDictionary().module_1.employees
  const shared = useDictionary().shared
  const [tabValue, setTabValue] = useState<TabType>('createUser')

  const currentConfig = formUserConfig(tEmployee)[tabValue]

  const [options, setOptions] = useState<{ users: any }>({ users: [] })
  const [RelatedUser, setRelatedUser] = useState<{ user: any }>({ user: [] })
  const [isSubmitting, setIsSubmitting] = useState(false)

  type formSchema = v.InferOutput<typeof currentConfig.schema>

  const computedDefaultValues = useMemo(() => {
    return currentConfig.fields.reduce((acc: any, f: any) => {
      acc[f.name] = f.type === 'number' ? 0 : ''

      return acc
    }, {})
  }, [tabValue, currentConfig])

  const {
    control,
    handleSubmit,
    trigger,
    reset,
    setFocus,
    formState: { errors }
  } = useForm<formSchema>({
    resolver: valibotResolver(currentConfig.schema as any),
    mode: 'onChange',
    defaultValues: computedDefaultValues
  })

  useEffect(() => {
    const fetchAllOptions = async () => {
      try {
        const [usersOptions] = await Promise.all([getUsersPaged({ pageSize: 1000 })])

        setOptions({
          users: usersOptions.items || []
        })
      } catch (error) {
        console.error('Error fetching form options:', error)
      }
    }

    const fetchRelatedUser = async (id: string) => {
      try {
        let userRes = await getUserWithId(id)

        console.log(userRes)
        setRelatedUser({
          user: userRes
        })
      } catch (error: any) {
        console.log(error)
      }
    }

    if (employeeData.userId && open) fetchRelatedUser(employeeData.userId)
    if (open) fetchAllOptions()
  }, [open])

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

  type TabType = 'createUser' | 'linkToUser' | 'unLinkUser'
  const tabOrder: TabType[] = ['createUser', 'linkToUser', 'unLinkUser']

  const fieldsByTab: Record<TabType, string[]> = {
    createUser: ['email', 'password'],
    linkToUser: ['userId'],
    unLinkUser: []
  }

  const handleSave = async () => {
    const currentFields = fieldsByTab[tabValue]

    const isTabValid = await trigger(currentFields as any)

    if (isTabValid) {
      handleSubmit(onFinalSubmit)()
    } else {
      console.log(errors)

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
    setTabValue(newValue)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const onFinalSubmit = async (data: any) => {
    console.log(data)

    setIsSubmitting(true)

    try {
      let response = null
      const employeeId = employeeData.id

      switch (tabValue) {
        case 'createUser':
          response = await employeesService.createUserForEmployee(employeeId, { ...data, employeeId: employeeId })
          break

        case 'linkToUser':
          if (data.userId) {
            response = await employeesService.assignUserToEmployee(employeeId, data.userId)
          } else {
            console.error('User ID is required for linking')
          }

          break

        case 'unLinkUser':
          response = await employeesService.unlinkEmployee(employeeId)
          break

        default:
          break
      }

      if (response) {
        console.log(`${tabValue} successful:`, response)
        toast.success(shared.messages.success)

        refetch?.()
        setOpen(false)
      }
    } catch (error: any) {
      console.log('Error saving employee:', error)
      console.log('حدث خطأ أثناء الحفظ: ' + (error.response?.data?.message || error.message))
      toast.error(shared.messages.error + ': ' + (error.response?.data?.message || error.message))
    } finally {
      setIsSubmitting(false)
    }
  }

  const [isPasswordShown, setIsPasswordShown] = useState(false)
  const [errorState, setErrorState] = useState<any | null>(null)
  const handleClickShowPassword = () => setIsPasswordShown(show => !show)

  return (
    <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth='md'>
      <DialogTitle className='border-be'>{t.userSettings}</DialogTitle>

      <DialogContent className='p-0'>
        <form key={tabValue}>
          <TabContext value={tabValue}>
            {RelatedUser?.user && Object.keys(RelatedUser.user).length > 0 && (
              <Grid size={{ xs: 12 }}>
                <Box
                  className='rounded-md'
                  sx={{
                    p: 5,
                    my: 4,
                    mx: 4,
                    backgroundColor: 'background.paper',
                    border: '1px solid',
                    borderColor: 'divider',
                    boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.05)',
                    '&:hover': {
                      boxShadow: '0px 6px 16px rgba(0, 0, 0, 0.08)'
                    },
                    position: 'relative' // جعل الأب relative عشان نتحكم في مكان الزرار بدقة
                  }}
                >
                  <Box
                    sx={{
                      position: 'absolute',
                      top: 16,
                      right: 16,
                      display: 'flex',
                      alignItems: 'center'
                    }}
                  >
                    <PermissionGate permission={PERMISSIONS.EMPLOYEES.EDIT}>
                      <OpenDialogOnElementClick
                        element={Button}
                        elementProps={{
                          size: 'small',
                          variant: 'text',
                          color: 'error',
                          startIcon: <i className='ri-link-unlink-m' />,
                          children: t.unLinkUser.unLinkUser || 'Unlink User'
                        }}
                        dialog={GlobalConfirmationDialog}
                        dialogProps={{
                          title: t.unLinkUser.unLinkUser || 'Unlink User',
                          description: t.unLinkUser.confirmationMessage || 'Are you sure you want to unlink this user?',
                          refetch: refetch,
                          type: 'delete',
                          actionService: () => employeesService.unlinkEmployee(employeeData.id)
                        }}
                      />
                    </PermissionGate>
                  </Box>

                  {/* عنوان تفاصيل المستخدم */}
                  <Typography variant='subtitle2' color='primary' className='mb-3'>
                    {t.linkedUserDetails || 'Linked User Details:'}
                  </Typography>

                  {/* بيانات المستخدم */}
                  <Grid container spacing={3} sx={{ mt: 2 }}>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <Typography variant='body2'>
                        <strong>{t.name || 'Name'}:</strong> {RelatedUser.user.fullName}
                      </Typography>
                    </Grid>

                    <Grid size={{ xs: 12, sm: 4 }}>
                      <Typography variant='body2'>
                        <strong>{t.email || 'Email'}:</strong> {RelatedUser.user.email}
                      </Typography>
                    </Grid>

                    <Grid size={{ xs: 12, sm: 4 }}>
                      <Typography variant='body2'>
                        <strong>{t.jobTitle || 'Job Title'}:</strong>{' '}
                        {RelatedUser.user.jobTitle || t.notAvailable || 'N/A'}
                      </Typography>
                    </Grid>
                  </Grid>
                </Box>
              </Grid>
            )}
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
                    alignItems: 'center',
                    justifyContent: 'center',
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
                aria-label='employee user tabs'
              >
                <Tab value='createUser' label={t.createUser.createUser} />
                <Tab value='linkToUser' label={t.linkToUser.linkToUser} />
                {/* <Tab value='unLinkUser' label={t.unLinkUser.unLinkUser} /> */}
              </TabList>
            </Box>

            <TabPanel value={tabValue} className='p-6'>
              <Grid container spacing={5}>
                {tabValue !== 'unLinkUser' ? (
                  (currentConfig.fields as any[]).map(field => (
                    <Grid size={{ xs: 12 }} key={`${tabValue}-${field.name}`}>
                      <Controller
                        name={field.name}
                        control={control}
                        render={({ field: controllerField }) => {
                          const Errors = errors as any

                          const passwordError = (errors as any).password

                          if (field.name === 'userId') {
                            return (
                              <Autocomplete
                                options={options.users || []}
                                getOptionLabel={option => option.fullName || ''}
                                isOptionEqualToValue={(option, value) => option.id === value}
                                value={options.users.find((user: any) => user.id === controllerField.value) || ''}
                                onChange={(_, newValue) => {
                                  controllerField.onChange(newValue ? newValue.id : '')
                                }}
                                renderOption={(props, option) => (
                                  <li {...props} key={option.id}>
                                    {option.fullName}
                                  </li>
                                )}
                                fullWidth
                                renderInput={params => (
                                  <TextField
                                    {...params}
                                    label={field.label}
                                    error={!!(errors as any)[field.name]}
                                    helperText={(errors as any)[field.name]?.message}
                                  />
                                )}
                              />
                            )
                          } else if (field.name == 'password') {
                            return (
                              <TextField
                                {...field}
                                fullWidth
                                sx={{
                                  '& .MuiFilledInput-root': {
                                    backgroundColor: 'rgb(var(--mui-palette-primary-mainChannel) / 0.04)'
                                  }
                                }}
                                label={field.label}
                                error={!!passwordError}
                                helperText={passwordError?.message}
                                id='login-password'
                                type={isPasswordShown ? 'text' : 'password'}
                                onChange={e => {
                                  controllerField.onChange(e.target.value)
                                  errorState !== null && setErrorState(null)
                                }}
                                slotProps={{
                                  input: {
                                    endAdornment: (
                                      <InputAdornment position='end'>
                                        <IconButton
                                          size='small'
                                          edge='end'
                                          onClick={handleClickShowPassword}
                                          onMouseDown={e => e.preventDefault()}
                                          aria-label='toggle password visibility'
                                        >
                                          <i className={isPasswordShown ? 'ri-eye-off-line' : 'ri-eye-line'} />
                                        </IconButton>
                                      </InputAdornment>
                                    )
                                  }
                                }}
                                {...(passwordError && { error: true, helperText: passwordError.message })}
                              />
                            )
                          }

                          return (
                            <TextField
                              {...controllerField}
                              value={controllerField.value ?? ''}
                              onChange={e => {
                                if (field.type === 'number') {
                                  controllerField.onChange(e.target.value === '' ? '' : Number(e.target.value))
                                } else {
                                  controllerField.onChange(e.target.value)
                                }
                              }}
                              fullWidth
                              label={field.label}
                              type={field.type || 'text'}
                              error={!!(errors as any)[field.name]}
                              InputLabelProps={field.type === 'date' ? { shrink: true } : undefined}
                              helperText={Errors[field.name]?.message || ''}
                            />
                          )
                        }}
                      />
                    </Grid>
                  ))
                ) : (
                  <Grid size={{ xs: 12 }}>
                    <Typography variant='body2' className='text-center py-4'>
                      {t.unLinkUser.confirmationMessage || 'Are you sure you want to unlink?'}
                    </Typography>
                  </Grid>
                )}
              </Grid>
            </TabPanel>
          </TabContext>

          {/* ACTIONS */}
          <DialogActions className='p-6 pt-0'>
            <Button variant='outlined' color='secondary' type='button' onClick={() => setOpen(false)}>
              {shared?.Cancel || 'Cancel'}
            </Button>

            <PermissionGate permission={PERMISSIONS.EMPLOYEES.EDIT}>
              <Button
                variant='contained'
                color='primary'
                type='button'
                onClick={handleSave}
                disabled={
                  isSubmitting ||
                  ((tabValue === 'createUser' || tabValue === 'linkToUser') && Object.keys(RelatedUser.user).length > 0)
                }
                startIcon={isSubmitting ? <CircularProgress size={20} color='inherit' /> : null}
              >
                {tabValue === 'createUser' && t.createUser.createUser}
                {tabValue === 'linkToUser' && t.linkToUser.linkToUser}
                {tabValue === 'unLinkUser' && t.unLinkUser.unLinkUser}
              </Button>
            </PermissionGate>
          </DialogActions>
        </form>
      </DialogContent>
    </Dialog>
  )
}
