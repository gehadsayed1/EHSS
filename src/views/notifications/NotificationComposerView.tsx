'use client'

import { useState, useMemo, useEffect } from 'react'

import { useParams, useRouter } from 'next/navigation'

import { useSession } from 'next-auth/react'

import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  RadioGroup,
  FormControlLabel,
  Radio,
  FormControl,
  FormLabel,
  FormHelperText,
  Select,
  MenuItem,
  Alert,
  Snackbar,
  CircularProgress
} from '@mui/material'

import { getNotificationQueryClient } from '@/modules/notifications/lib/queryClient'

import { useDictionary } from '@/contexts/DictionaryContext'

import UserPicker from '@/components/ssmsComponents/UserPicker'

import { NOTIFICATION_TYPE_OPTIONS } from '@/modules/notifications/constants/notificationStyles'
import { sendToUser, sendToRole, sendToAll } from '@/modules/notifications/services/notificationService'
import { notificationKeys } from '@/modules/notifications/lib/queryKeys'
import type { SendNotificationModel } from '@/modules/notifications/types/notification.types'

type TargetType = 'user' | 'role' | 'all'

const TARGET_ROLES = ['Admin', 'CEO', 'SafetyManager', 'SafetyOfficer', 'Viewer']

interface LinkTargetOption {
  label: Record<string, string>
  clickUrl: string
  icon?: string
  matchType?: string
}

const LINK_TARGET_OPTIONS: LinkTargetOption[] = [
  { label: { en: 'None', ar: 'بدون' }, clickUrl: '', icon: 'ri-close-line' },
  { label: { en: 'Dashboard', ar: 'لوحة التحكم' }, clickUrl: '/dashboards/landing', icon: 'ri-dashboard-line' },
  { label: { en: 'Incidents', ar: 'الحوادث' }, clickUrl: '/incidents', icon: 'ri-error-warning-line', matchType: 'incident' },
  { label: { en: 'Risk Register', ar: 'سجل المخاطر' }, clickUrl: '/risk-management/risk-listing', icon: 'ri-funds-box-line', matchType: 'riskassessment' },
  { label: { en: 'Inspections', ar: 'التفتيش' }, clickUrl: '/operations-safety/inspections', icon: 'ri-search-eye-line', matchType: 'inspection' },
  { label: { en: 'Audits', ar: 'التدقيق' }, clickUrl: '/operations-safety/audits', icon: 'ri-clipboard-check-line', matchType: 'audit' },
  { label: { en: 'Work Permits', ar: 'تصاريح العمل' }, clickUrl: '/operations-safety/work-permits', icon: 'ri-file-list-3-line', matchType: 'permit' },
  { label: { en: 'Confined Space', ar: 'الأماكن المغلقة' }, clickUrl: '/confined-space/dashboard', icon: 'ri-door-open-line' },
  { label: { en: 'Environmental Cases', ar: 'الحالات البيئية' }, clickUrl: '/environmental/dashboard', icon: 'ri-plant-line', matchType: 'environmental' },
  { label: { en: 'Equipment', ar: 'المعدات' }, clickUrl: '/equipment/dashboard', icon: 'ri-tools-line' },
  { label: { en: 'First Aid Boxes', ar: 'صناديق الإسعافات' }, clickUrl: '/first-aid/dashboard', icon: 'ri-first-aid-kit-line', matchType: 'firstaidexpired' },
  { label: { en: 'Evacuation Drills', ar: 'تدريبات الإخلاء' }, clickUrl: '/evacuation/dashboard', icon: 'ri-alarm-warning-line', matchType: 'evacuation' },
  { label: { en: 'Reports', ar: 'التقارير' }, clickUrl: '/reports/reports-list', icon: 'ri-file-chart-line' },
  { label: { en: 'Document Library', ar: 'مكتبة المستندات' }, clickUrl: '/document-library', icon: 'ri-folder-2-line' },
  { label: { en: 'Training', ar: 'التدريب' }, clickUrl: '/training/dashboard', icon: 'ri-graduation-cap-line', matchType: 'training' },
  { label: { en: 'Tasks', ar: 'المهام' }, clickUrl: '/task', icon: 'ri-task-line', matchType: 'correctiveaction' },
  { label: { en: 'Observations', ar: 'الملاحظات' }, clickUrl: '/observation', icon: 'ri-eye-line' },
  { label: { en: 'NIOSH Analysis', ar: 'تحليل NIOSH' }, clickUrl: '/niosh', icon: 'ri-calculator-line' }
]

const NotificationComposerView = () => {
  const { lang: locale } = useParams()
  const router = useRouter()
  const isAr = locale === 'ar'
  const { data: session, status } = useSession()
  const dict = useDictionary()
  const t = useMemo(() => (dict as any)?.notifications?.compose ?? {}, [dict])

  const [targetType, setTargetType] = useState<TargetType>('user')
  const [selectedUserName, setSelectedUserName] = useState<string>('')
  const [selectedUserId, setSelectedUserId] = useState<string>('')
  const [selectedRole, setSelectedRole] = useState('')
  const [notificationType, setNotificationType] = useState('')
  const [title, setTitle] = useState('')
  const [titleAr, setTitleAr] = useState('')
  const [message, setMessage] = useState('')
  const [messageAr, setMessageAr] = useState('')
  const [sourceName, setSourceName] = useState('')
  const [selectedLinkTarget, setSelectedLinkTarget] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [touched, setTouched] = useState(false)

  const roles = (session?.user?.roles ?? []) as string[]
  const isAdmin = roles.includes('Admin')

  const dataJson = useMemo(() => {
    if (!selectedLinkTarget) return '{}'

    return JSON.stringify({ ClickUrl: selectedLinkTarget })
  }, [selectedLinkTarget])

  const canSend = useMemo(() => {
    if (targetType === 'user' && !selectedUserId) return false
    if (targetType === 'role' && !selectedRole) return false
    if (!title && !titleAr) return false
    if (!message && !messageAr) return false

    return true
  }, [targetType, selectedUserId, selectedRole, title, titleAr, message, messageAr])

  const matchedLinkTarget = useMemo(() => {
    if (!notificationType) return ''

    return LINK_TARGET_OPTIONS.find(opt => opt.matchType === notificationType)?.clickUrl ?? ''
  }, [notificationType])

  useEffect(() => {
    if (matchedLinkTarget && !selectedLinkTarget) {
      setSelectedLinkTarget(matchedLinkTarget)
    }
  }, [matchedLinkTarget, selectedLinkTarget])

  if (status === 'loading') {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
        <CircularProgress />
      </Box>
    )
  }

  const resetForm = () => {
    setTouched(false)
    setSelectedUserName('')
    setSelectedUserId('')
    setNotificationType('')
    setTitle('')
    setTitleAr('')
    setMessage('')
    setMessageAr('')
    setSourceName('')
    setSelectedLinkTarget('')
  }

  const handleSend = async () => {
    setTouched(true)
    if (!canSend) return

    const body: SendNotificationModel = {
      notificationType: notificationType || null,
      sourceName: sourceName || null,
      title: title || null,
      titleAr: titleAr || null,
      message: message || null,
      messageAr: messageAr || null,
      data: dataJson !== '{}' ? dataJson : null
    }

    setSending(true)
    setError('')

    try {
      if (targetType === 'user' && selectedUserId) {
        await sendToUser(selectedUserId, body)
      } else if (targetType === 'role' && selectedRole) {
        await sendToRole(selectedRole, body)
      } else if (targetType === 'all') {
        await sendToAll(body)
      } else {
        setError(t.selectRecipientRequired ?? (isAr ? 'يرجى تحديد المستلم' : 'Please select a recipient'))

        return
      }

      setSuccess(true)
      resetForm()
      getNotificationQueryClient().invalidateQueries({ queryKey: notificationKeys.lists() })
    } catch (err) {
      console.error('[NotificationComposer] Send failed:', err)
      setError(t.failed ?? (isAr ? 'فشل إرسال التنبيه' : 'Failed to send notification'))
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      {!isAdmin && (
        <Alert severity='warning'>
          {t.noPermission ?? (isAr ? 'ليس لديك صلاحية إرسال التنبيهات' : 'You do not have permission to send notifications')}
        </Alert>
      )}
      {isAdmin && (
      <Box>
        <Box className='flex items-center justify-between flex-wrap gap-4 mbe-6'>
          <Box>
            <Typography variant='h4' className='font-semibold'>
              {t.title ?? (isAr ? 'إرسال تنبيه' : 'Send Notification')}
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              {t.subtitle ?? (isAr ? 'إنشاء وإرسال تنبيه للمستخدمين' : 'Create and send a notification to users')}
            </Typography>
          </Box>
        </Box>

        <Card>
          <CardContent className='flex flex-col gap-6'>
            <FormControl>
              <FormLabel>{t.recipientType ?? (isAr ? 'نوع المستلم' : 'Recipient Type')}</FormLabel>
              <RadioGroup row value={targetType} onChange={(_, v) => setTargetType(v as TargetType)}>
                <FormControlLabel value='user' control={<Radio />} label={t.user ?? (isAr ? 'مستخدم' : 'User')} />
                <FormControlLabel value='role' control={<Radio />} label={t.role ?? (isAr ? 'دور' : 'Role')} />
                <FormControlLabel value='all' control={<Radio />} label={t.allUsers ?? (isAr ? 'الكل' : 'All Users')} />
              </RadioGroup>
            </FormControl>

            {targetType === 'user' && (
              <UserPicker
                value={selectedUserName}
                onChange={(_name, _jobTitle, id) => {
                  setSelectedUserName(_name)
                  setSelectedUserId(id ?? '')
                }}
                locale={locale as string}
                label={t.selectRecipient ?? (isAr ? 'اختر مستلم' : 'Select Recipient')}
                error={touched && !selectedUserId}
                helperText={touched && !selectedUserId ? (isAr ? 'يرجى اختيار مستلم' : 'Please select a recipient') : undefined}
              />
            )}

            {targetType === 'role' && (
              <FormControl>
                <FormLabel>{t.selectRole ?? (isAr ? 'اختر الدور' : 'Select Role')}</FormLabel>
                <RadioGroup row value={selectedRole} onChange={(_, v) => setSelectedRole(v)}>
                  {TARGET_ROLES.map(role => (
                    <FormControlLabel key={role} value={role} control={<Radio />} label={role} />
                  ))}
                </RadioGroup>
              </FormControl>
            )}

            <FormControl size='small'>
              <FormLabel>{t.notificationType ?? (isAr ? 'نوع التنبيه' : 'Notification Type')}</FormLabel>
              <Select
                value={notificationType}
                onChange={e => setNotificationType(e.target.value)}
                displayEmpty
              >
                <MenuItem value=''>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, color: 'text.disabled' }}>
                    <i className='ri-notification-3-line text-sm' />
                    {isAr ? 'اختر النوع' : 'Select type'}
                  </Box>
                </MenuItem>
                {NOTIFICATION_TYPE_OPTIONS.map(opt => (
                  <MenuItem key={opt.value} value={opt.value}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <i className={`${opt.icon} text-sm`} style={{ color: opt.color }} />
                      {isAr ? opt.ar : opt.en}
                    </Box>
                  </MenuItem>
                ))}
              </Select>
              <FormHelperText>
                {t.typeHelper ?? (isAr ? 'نوع التنبيه يحدد التصنيف البصري فقط. استخدم "الرابط عند النقر" أدناه لتحديد وجهة النقر.' : 'Notification type controls the visual label only. Use "Click Link" below to set the navigation target.')}
              </FormHelperText>
            </FormControl>

            <Box className='flex gap-4 flex-wrap'>
              <TextField
                className='flex-1 min-w-[200px]'
                required={!titleAr}
                label={t.titleEn ?? (isAr ? 'العنوان (إنجليزي)' : 'Title (English)')}
                value={title}
                onChange={e => setTitle(e.target.value)}
                size='small'
                error={touched && !title && !titleAr}
                helperText={touched && !title && !titleAr ? (isAr ? 'العنوان مطلوب' : 'Title is required') : undefined}
              />
              <TextField
                className='flex-1 min-w-[200px]'
                required={!title}
                label={t.titleAr ?? (isAr ? 'العنوان (عربي)' : 'Title (Arabic)')}
                value={titleAr}
                onChange={e => setTitleAr(e.target.value)}
                size='small'
                error={touched && !titleAr && !title}
                helperText={touched && !titleAr && !title ? (isAr ? 'العنوان مطلوب' : 'Title is required') : undefined}
              />
            </Box>

            <Box className='flex gap-4 flex-wrap'>
              <TextField
                className='flex-1 min-w-[200px]'
                required={!messageAr}
                label={t.messageEn ?? (isAr ? 'الرسالة (إنجليزي)' : 'Message (English)')}
                value={message}
                onChange={e => setMessage(e.target.value)}
                multiline
                minRows={2}
                size='small'
                error={touched && !message && !messageAr}
                helperText={touched && !message && !messageAr ? (isAr ? 'الرسالة مطلوبة' : 'Message is required') : undefined}
              />
              <TextField
                className='flex-1 min-w-[200px]'
                required={!message}
                label={t.messageAr ?? (isAr ? 'الرسالة (عربي)' : 'Message (Arabic)')}
                value={messageAr}
                onChange={e => setMessageAr(e.target.value)}
                multiline
                minRows={2}
                size='small'
                error={touched && !messageAr && !message}
                helperText={touched && !messageAr && !message ? (isAr ? 'الرسالة مطلوبة' : 'Message is required') : undefined}
              />
            </Box>

            <TextField
              label={t.sourceName ?? (isAr ? 'اسم المصدر' : 'Source Name')}
              value={sourceName}
              onChange={e => setSourceName(e.target.value)}
              placeholder={t.sourcePlaceholder ?? (isAr ? 'مثال: SSMS Admin' : 'e.g. SSMS Admin')}
              size='small'
            />

            <FormControl>
              <FormLabel>{t.linkTarget ?? (isAr ? 'الرابط عند النقر' : 'Click Link')}</FormLabel>
              <Select
                value={selectedLinkTarget}
                onChange={e => setSelectedLinkTarget(e.target.value)}
                displayEmpty
                size='small'
              >
                {LINK_TARGET_OPTIONS.map(opt => (
                  <MenuItem key={opt.clickUrl} value={opt.clickUrl}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <i className={`${opt.icon} text-sm`} />
                      {isAr ? opt.label.ar : opt.label.en}
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {error && <Alert severity='error'>{error}</Alert>}

            <Box className='flex gap-3'>
              <Button variant='contained' onClick={handleSend} disabled={!canSend || sending}>
                {sending
                  ? t.sending ?? (isAr ? 'جاري الإرسال...' : 'Sending...')
                  : t.send ?? (isAr ? 'إرسال' : 'Send')}
              </Button>
              <Button variant='outlined' onClick={() => router.back()}>
                {t.cancel ?? (isAr ? 'إلغاء' : 'Cancel')}
              </Button>
            </Box>
          </CardContent>
        </Card>

        <Snackbar
          open={success}
          autoHideDuration={4000}
          onClose={() => setSuccess(false)}
          message={t.success ?? (isAr ? 'تم إرسال التنبيه بنجاح' : 'Notification sent successfully')}
        />
      </Box>
      )}
    </>
  )
}

export default NotificationComposerView
