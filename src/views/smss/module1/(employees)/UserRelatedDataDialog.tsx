'use client'

import { useEffect, useState } from 'react'

import { useParams } from 'next/navigation'

import type { ButtonProps } from '@mui/material'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  CircularProgress,
  Typography,
  Stack,
  Divider,
  Chip,
  Box,
  Button
} from '@mui/material'

import { toast } from 'react-toastify'

import type { LucideIcon } from 'lucide-react'
import { ArrowRight, Building2, CalendarRange, Clock, Gavel, IdCard, ShieldCheck } from 'lucide-react'

import { employeesService } from '@/services/(companyDataModule)/EmployeeService'
import { useDictionary } from '@/contexts/DictionaryContext'
import OpenDialogOnElementClick from '@/components/dialogs/OpenDialogOnElementClick'
import type { ThemeColor } from '@/@core/types'
import { ExportDataGridModal } from '@/components/ssmsComponents/ExportDataGridModal'
import { PermissionGate } from '@/features/permissions/components/PermissionGate'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'

import type { Employee } from '@/types/smss/companyDataModule/employeeTypes'

type Props = {
  open: boolean
  setOpen: (open: boolean) => void
  type: 'violations' | 'certifications' | 'trainings'
  userId: number
  userInfo: Employee
  title: string
}

const endpointMap = {
  violations: (id: number) => employeesService.getEmployeeViolations(id),
  certifications: (id: number) => employeesService.getEmployeeCertifications(id),
  trainings: (id: number) => employeesService.getEmployeeTrainings(id)
}

const titleMap: any = {
  violations: { ar: 'تقرير المخالفات', en: 'Violations Report' },
  certifications: { ar: 'تقرير الشهادات', en: 'Certifications Report' },
  trainings: { ar: 'تقرير الدورات التدريبية', en: 'Trainings Report' }
}

export const buttonProps = (children: string, color: ThemeColor, variant: ButtonProps['variant']): ButtonProps => ({
  children,
  color,
  variant
})

const UserRelatedDataDialog = ({ open, setOpen, type, userId, userInfo, title }: Props) => {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const params = useParams()
  const { lang: locale } = params
  const dictionary = useDictionary()
  const shared = dictionary.shared

  const fetchData = async () => {
    try {
      setLoading(true)

      const res = await endpointMap[type](userId)

      console.log(res.items)
      setData(res.items || [])
    } catch (err) {
      console.error(err)
      setData([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (open) {
      fetchData()
    }
  }, [open, type, userId])

  const renderItem = (item: any) => {
    const formatDate = (dateString: string) => {
      if (!dateString) return '---'
      const date = new Date(dateString)

      return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      }).format(date)
    }

    const InfoRow = ({ icon: Icon, text, variant = 'body2' }: { icon: LucideIcon; text: any; variant?: any }) => (
      <Stack direction='row' alignItems='center' spacing={1} sx={{ mt: 0.5 }}>
        <Icon size={16} style={{ color: 'var(--mui-palette-text-secondary)' }} />
        <Typography variant={variant} color='text.secondary'>
          {text}
        </Typography>
      </Stack>
    )

    switch (type) {
      case 'trainings':
        return (
          <Box sx={{ width: '100%' }}>
            <Typography variant='subtitle1' fontWeight={700} color='primary.main'>
              {locale === 'ar' ? item.trainingNameAr : item.trainingName}
            </Typography>

            <InfoRow icon={Building2} text={item.trainingProvider} />
            <InfoRow icon={Clock} text={`${item.durationHours}h`} />

            <Stack direction='row' alignItems='center' spacing={1} sx={{ mt: 1 }}>
              <CalendarRange size={14} strokeWidth={2} style={{ color: 'var(--mui-palette-text-secondary)' }} />
              <Typography variant='caption' sx={{ bgcolor: 'action.hover', px: 1, borderRadius: 1 }}>
                {formatDate(item.trainingDate)}
              </Typography>

              <ArrowRight size={12} strokeWidth={2} style={{ color: 'var(--mui-palette-text-disabled)' }} />

              <Typography variant='caption' sx={{ bgcolor: 'action.hover', px: 1, borderRadius: 1 }}>
                {formatDate(item.expiryDate)}
              </Typography>
            </Stack>

            {item.notes && (
              <Typography variant='caption' display='block' sx={{ mt: 1, fontStyle: 'italic', color: 'text.disabled' }}>
                * {item.notes}
              </Typography>
            )}
          </Box>
        )

      case 'violations':
        return (
          <Box sx={{ width: '100%' }}>
            <Stack direction='row' justifyContent='space-between' alignItems='flex-start'>
              <Typography variant='subtitle1' fontWeight={700} sx={{ margin: '0 4px' }} color='error.main'>
                {locale === 'ar' ? item.violationTypeAr : item.violationType}
              </Typography>
              <Chip label={formatDate(item.violationDate)} size='small' variant='outlined' color='error' />
            </Stack>

            <Typography
              variant='body2'
              sx={{ my: 1, p: 1, bgcolor: 'error.lighter', borderRadius: 1, color: 'error.main' }}
            >
              {locale === 'ar' ? item.descriptionAr : item.description}
            </Typography>

            <InfoRow icon={Gavel} text={`Action: ${item.actionTaken}`} />
          </Box>
        )

      case 'certifications':
        return (
          <Box sx={{ width: '100%' }}>
            <Stack direction='row' justifyContent='space-between'>
              <Typography variant='subtitle1' fontWeight={700}>
                {locale === 'ar' ? item.certificationTypeAr : item.certificationType}
              </Typography>
              <Chip
                label={item.isActive ? (locale === 'ar' ? 'نشط' : 'Active') : locale === 'ar' ? 'منتهي' : 'Inactive'}
                color={item.isActive ? 'success' : 'error'}
                size='small'
                variant='outlined'
              />
            </Stack>

            <InfoRow icon={ShieldCheck} text={item.issuingAuthority} />
            <InfoRow icon={IdCard} text={`ID: ${item.certificateNumber}`} />

            <Divider sx={{ my: 1, borderStyle: 'dashed' }} />

            <Stack direction='row' spacing={2}>
              <Box>
                <Typography variant='caption' color='text.disabled' display='block'>
                  {locale === 'ar' ? 'تاريخ الإصدار' : 'Issued'}
                </Typography>
                <Typography variant='caption' fontWeight={600}>
                  {formatDate(item.issueDate)}
                </Typography>
              </Box>
              <Box>
                <Typography variant='caption' color='text.disabled' display='block'>
                  {locale === 'ar' ? 'تاريخ الانتهاء' : 'Expiry'}
                </Typography>
                <Typography variant='caption' fontWeight={600}>
                  {formatDate(item.expiryDate)}
                </Typography>
              </Box>
            </Stack>
          </Box>
        )

      default:
        return null
    }
  }

  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleDelete = async (id: string) => {
    try {
      setDeletingId(id)
      let res = null

      switch (type) {
        case 'certifications':
          res = await employeesService.deleteCertification(id)
          break
        case 'trainings':
          res = await employeesService.deleteTraining(id)
          break
        case 'violations':
          res = await employeesService.deleteViolation(id)
          break
      }

      if (res) {
        toast.success(shared.messages.success)
      }

      setData(prev => prev.filter(item => item.id !== id))
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth='md'>
      <DialogTitle className='flex items-center justify-between'>
        {title}

        <Box>
          <PermissionGate permission={PERMISSIONS.EMPLOYEES.VIEW}>
            <OpenDialogOnElementClick
              element={Button}
              elementProps={{
                ...buttonProps(dictionary['shared'].Export, 'secondary', 'outlined'),
                startIcon: <i className='ri-upload-2-line' />,
                className: 'h-full min-w-[140px]'
              }}
              dialog={ExportDataGridModal}
              dialogProps={{
                dataFn: () => endpointMap[type](userId),
                renderItem: renderItem,
                title: titleMap[type][locale === 'ar' ? 'ar' : 'en'],
                isRtl: locale == 'ar',
                logoSrc: '/images/logos/SSMS_Logo.png',
                headerInfo: () => (
                  <>
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 1.5,
                        alignItems: locale === 'ar' ? 'flex-start' : 'flex-start'
                      }}
                    >
                      {/* السطر الأول: الاسم بجانب الإيميل */}
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'row',
                          gap: 4,
                          flexWrap: 'wrap'
                        }}
                      >
                        {/* حقل الاسم */}
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Typography sx={{ fontSize: '12px', fontWeight: '800', color: 'text.secondary' }}>
                            {locale === 'ar' ? 'الاسم:' : 'Name:'}
                          </Typography>
                          <Typography sx={{ fontSize: '12px' }}>
                            {locale === 'ar' ? userInfo?.fullNameAr : userInfo?.fullName}
                          </Typography>
                        </Box>

                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Typography sx={{ fontSize: '12px', fontWeight: '800', color: 'text.secondary' }}>
                            {locale === 'ar' ? 'الوظيفة:' : 'Job Title:'}
                          </Typography>
                          <Typography sx={{ fontSize: '12px' }}>
                            {locale === 'ar' ? userInfo?.jobTitleAr : userInfo?.jobTitle}
                          </Typography>
                        </Box>
                      </Box>

                      {/* حقل الإيميل */}
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Typography sx={{ fontSize: '12px', fontWeight: '800', color: 'text.secondary' }}>
                          {locale === 'ar' ? 'البريد الإلكتروني:' : 'Email:'}
                        </Typography>
                        <Typography sx={{ fontSize: '12px' }}>{userInfo?.email}</Typography>
                      </Box>
                    </Box>
                  </>
                )
              }}
            />
          </PermissionGate>
          <IconButton onClick={() => setOpen(false)}>
            <i className='ri-close-line' />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent dividers>
        {loading ? (
          <div className='flex justify-center py-6'>
            <CircularProgress />
          </div>
        ) : data.length === 0 ? (
          <Typography align='center'>No Data</Typography>
        ) : (
          <div className='flex flex-col gap-3'>
            {data.map((item, index) => (
              <div key={item.id} className='border rounded-lg p-3 flex justify-between items-start gap-4'>
                {/* Left Content */}
                <div className='flex flex-col gap-1'>{renderItem(item)}</div>

                {/* Delete Button */}
                <PermissionGate permission={PERMISSIONS.EMPLOYEES.DELETE}>
                  <IconButton
                    size='small'
                    color='error'
                    disabled={deletingId === item.id}
                    onClick={() => handleDelete(item.id)}
                  >
                    {deletingId === item.id ? <CircularProgress size={16} /> : <i className='ri-delete-bin-line' />}
                  </IconButton>
                </PermissionGate>
              </div>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default UserRelatedDataDialog
