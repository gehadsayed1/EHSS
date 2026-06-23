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
  Alert,
  Snackbar,
  CircularProgress
} from '@mui/material'

import { getNotificationQueryClient } from '@/modules/notifications/lib/queryClient'

import { useDictionary } from '@/contexts/DictionaryContext'

import { NOTIFICATION_TYPE_OPTIONS } from '@/modules/notifications/constants/notificationStyles'
import { LINK_TARGET_OPTIONS } from '@/modules/notifications/constants/notificationLinks'
import { sendToUser, sendToRole, sendToAll } from '@/modules/notifications/services/notificationService'
import { notificationKeys } from '@/modules/notifications/lib/queryKeys'
import type { SendNotificationModel } from '@/modules/notifications/types/notification.types'

import NotificationTypeSelect from '@/modules/notifications/components/NotificationTypeSelect'
import LinkTargetSelect from '@/modules/notifications/components/LinkTargetSelect'
import RecipientSelector from '@/modules/notifications/components/RecipientSelector'

type TargetType = 'user' | 'role' | 'all'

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
            <RecipientSelector
              targetType={targetType}
              onTargetTypeChange={setTargetType}
              locale={locale as string}
              selectedUserName={selectedUserName}
              selectedUserId={selectedUserId}
              onUserChange={(name, id) => {
                setSelectedUserName(name)
                setSelectedUserId(id)
              }}
              selectedRole={selectedRole}
              onRoleChange={setSelectedRole}
              touched={touched}
              isAr={isAr}
              labels={{
                recipientType: t.recipientType,
                user: t.user,
                role: t.role,
                allUsers: t.allUsers,
                selectRecipient: t.selectRecipient,
                selectRole: t.selectRole,
                pleaseSelectRecipient: undefined
              }}
            />

            <NotificationTypeSelect
              value={notificationType}
              onChange={setNotificationType}
              options={NOTIFICATION_TYPE_OPTIONS}
              isAr={isAr}
              label={t.notificationType}
              helperText={t.typeHelper ?? (isAr ? 'نوع التنبيه يحدد التصنيف البصري فقط. استخدم "الرابط عند النقر" أدناه لتحديد وجهة النقر.' : 'Notification type controls the visual label only. Use "Click Link" below to set the navigation target.')}
            />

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

            <LinkTargetSelect
              value={selectedLinkTarget}
              onChange={setSelectedLinkTarget}
              options={LINK_TARGET_OPTIONS}
              isAr={isAr}
              label={t.linkTarget}
            />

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
