'use client'

import { useRef, useState, useEffect } from 'react'
import type { MouseEvent, ReactNode } from 'react'

import { useParams, useRouter } from 'next/navigation'

import IconButton from '@mui/material/IconButton'
import Badge from '@mui/material/Badge'
import Popper from '@mui/material/Popper'
import Fade from '@mui/material/Fade'
import Paper from '@mui/material/Paper'
import ClickAwayListener from '@mui/material/ClickAwayListener'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import Tooltip from '@mui/material/Tooltip'
import Divider from '@mui/material/Divider'
import useMediaQuery from '@mui/material/useMediaQuery'
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'
import type { Theme } from '@mui/material/styles'

import classnames from 'classnames'
import PerfectScrollbar from 'react-perfect-scrollbar'
import { formatDistanceToNow, isToday, isYesterday, isThisWeek } from 'date-fns'
import { ar, enUS } from 'date-fns/locale'

import type { NotificationItem } from '@/modules/notifications/types/notification.types'
import { getTypeStyle } from '@/modules/notifications/constants/notificationStyles'
import { getNotificationRedirect, getViewPermissionForType, parseNotificationData } from '@/modules/notifications/utils/notificationRouter'
import type { Locale } from '@configs/i18n'

import CustomAvatar from '@core/components/mui/Avatar'

import themeConfig from '@configs/themeConfig'

import { useSettings } from '@core/hooks/useSettings'
import { useAppDispatch, useAppSelector } from '@/libs/redux/hooks'
import { useDictionary } from '@/contexts/DictionaryContext'

import { markAsRead, markAllAsRead } from '@/redux-store/slices/notification'

import {
  markAsRead as apiMarkAsRead,
  markAllAsRead as apiMarkAllAsRead
} from '@/modules/notifications/services/notificationService'

import { getLocalizedUrl } from '@/utils/i18n'
import { useAppPermission } from '@/hooks/usePermissions'
import type { AppPermission } from '@/types/smss/permissionsTypes'

const ScrollWrapper = ({ children, hidden }: { children: ReactNode; hidden: boolean }) => {
  if (hidden) {
    return <div className='overflow-x-hidden bs-full'>{children}</div>
  }

  return (
    <PerfectScrollbar className='bs-full' options={{ wheelPropagation: false, suppressScrollX: true }}>
      {children}
    </PerfectScrollbar>
  )
}

const formatTimeGroup = (date: Date, locale: string, dict: Record<string, string>) => {
  if (isToday(date)) return dict.timeToday ?? (locale === 'ar' ? 'اليوم' : 'Today')
  if (isYesterday(date)) return dict.timeYesterday ?? (locale === 'ar' ? 'أمس' : 'Yesterday')
  if (isThisWeek(date)) return dict.timeThisWeek ?? (locale === 'ar' ? 'هذا الأسبوع' : 'This Week')

  return dict.timeEarlier ?? (locale === 'ar' ? 'سابقاً' : 'Earlier')
}

interface TimeGroup {
  label: string
  items: NotificationItem[]
}

function groupByTime(items: NotificationItem[], locale: string, dict: Record<string, string>): TimeGroup[] {
  const groups = new Map<string, NotificationItem[]>()

  for (const item of items) {
    const label = formatTimeGroup(new Date(item.createdAt), locale, dict)
    const group = groups.get(label) ?? []

    group.push(item)
    groups.set(label, group)
  }

  return [
    ...groups.entries()
  ].map(([label, groupItems]) => ({
    label: label as string,
    items: groupItems
  }))
}

export const CONNECTION_DOT_CLASSES = `
  @keyframes notifPulse {
    0%, 100% { opacity: 1; transform: scale(1); }
    50% { opacity: 0.5; transform: scale(1.3); }
  }
`

const NotificationDropdown = () => {
  const [open, setOpen] = useState(false)

  const dispatch = useAppDispatch()
  const notifications = useAppSelector(s => s.notifications.notifications)
  const unreadCount = useAppSelector(s => s.notifications.unreadCount)
  const isConnected = useAppSelector(s => s.notifications.isConnected)

  const { lang: locale } = useParams()
  const router = useRouter()
  const dict = useDictionary()
  const t = (dict as any)?.notifications?.dropdown ?? {} as Record<string, string>
  const hidden = useMediaQuery((theme: Theme) => theme.breakpoints.down('lg'))
  const isSmallScreen = useMediaQuery((theme: Theme) => theme.breakpoints.down('sm'))
  const { settings } = useSettings()

  const anchorRef = useRef<HTMLButtonElement>(null)
  const ref = useRef<HTMLDivElement | null>(null)

  const [pulseKey, setPulseKey] = useState(0)
  const prevCountRef = useRef(unreadCount)

  useEffect(() => {
    if (unreadCount > prevCountRef.current) {
      setPulseKey(k => k + 1)
    }

    prevCountRef.current = unreadCount
  }, [unreadCount])

  const handleClose = () => setOpen(false)
  const handleToggle = () => setOpen(prev => !prev)

  const { hasPermission } = useAppPermission()

  const handleReadNotification = async (event: MouseEvent<HTMLElement>, id: string, clickUrl?: string) => {
    event.stopPropagation()

    dispatch(markAsRead(id))

    apiMarkAsRead(id).catch(err => {
      if (process.env.NODE_ENV === 'development') {
        console.error('[NotificationsDropdown] markAsRead failed:', err)
      }
    })

    if (clickUrl) {
      router.push(getLocalizedUrl(clickUrl.startsWith('/') ? clickUrl : `/${clickUrl}`, locale as Locale))
      handleClose()
    }
  }

  const handleNotificationRowClick = (notification: NotificationItem) => {
    const parsedData = parseNotificationData(notification.data)
    dispatch(markAsRead(notification.id))
    apiMarkAsRead(notification.id).catch(() => {})

    const viewPerm = getViewPermissionForType(notification.notificationType)
    const hasView = viewPerm ? hasPermission(viewPerm) : false
    const redirectUrl = getNotificationRedirect(
      notification.notificationType,
      notification.sourceId,
      parsedData.ClickUrl,
      hasView
    )

    if (redirectUrl) {
      router.push(getLocalizedUrl(redirectUrl.startsWith('/') ? redirectUrl : `/${redirectUrl}`, locale as Locale))
      handleClose()
    }
  }

  const handleReadAllNotifications = async () => {
    dispatch(markAllAsRead())

    apiMarkAllAsRead().catch(err => {
      if (process.env.NODE_ENV === 'development') {
        console.error('[NotificationsDropdown] markAllAsRead failed:', err)
      }
    })
  }

  const dropdownItems = notifications.slice(0, 10)
  const timeGroups = groupByTime(dropdownItems, (locale as string) ?? 'en', t)

  return (
    <>
      <style>{CONNECTION_DOT_CLASSES}</style>
      <IconButton ref={anchorRef} onClick={handleToggle} className='!text-textPrimary' suppressHydrationWarning>
        <Badge
          color='error'
          className='cursor-pointer'
          badgeContent={unreadCount > 99 ? '99+' : unreadCount}
          invisible={unreadCount === 0}
          anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
          sx={{
            '& .MuiBadge-badge': {
              animation: pulseKey > 0 ? 'notifPulse 0.4s ease-in-out' : 'none'
            }
          }}
        >
          <i className='ri-notification-2-line' />
        </Badge>
        <Box
          sx={{
            position: 'absolute',
            top: 4,
            right: 2,
            width: 6,
            height: 6,
            borderRadius: '50%',
            bgcolor: isConnected ? '#00E396' : '#999',
            animation: isConnected ? 'notifPulse 2s infinite' : 'none',
            pointerEvents: 'none'
          }}
        />
      </IconButton>

      <Popper
        open={open}
        transition
        disablePortal
        placement='bottom-end'
        ref={ref}
        anchorEl={anchorRef.current}
        {...(isSmallScreen
          ? {
              className: 'is-full !mbs-4 z-[1] max-bs-[550px] bs-[550px]',
              modifiers: [
                {
                  name: 'preventOverflow',
                  options: { padding: themeConfig.layoutPadding }
                }
              ]
            }
          : { className: 'is-96 !mbs-4 z-[1] max-bs-[550px] bs-[550px]' })}
      >
        {({ TransitionProps, placement }) => (
          <Fade {...TransitionProps} style={{ transformOrigin: placement === 'bottom-end' ? 'right top' : 'left top' }}>
            <Paper className={classnames('bs-full', settings.skin === 'bordered' ? 'border shadow-none' : 'shadow-lg')}>
              <ClickAwayListener onClickAway={handleClose}>
                <div className='bs-full flex flex-col'>
                  <div className='flex items-center justify-between plb-2 pli-4 is-full gap-4'>
                    <Typography variant='h5' className='flex-auto'>
                      {t.title ?? (locale === 'ar' ? 'التنبيهات' : 'Notifications')}
                    </Typography>
                    {unreadCount > 0 && (
                      <Chip
                        size='small'
                        variant='tonal'
                        color='primary'
                        label={unreadCount}
                      />
                    )}
                    <Tooltip
                      title={t.markAllAsRead ?? (locale === 'ar' ? 'تعيين الكل كمقروء' : 'Mark all as read')}
                      placement={placement === 'bottom-end' ? 'left' : 'right'}
                    >
                      {dropdownItems.length > 0 ? (
                        <IconButton size='small' onClick={handleReadAllNotifications} className='text-textPrimary'>
                          <i className='ri-mail-open-line' />
                        </IconButton>
                      ) : (
                        <span />
                      )}
                    </Tooltip>
                  </div>

                  <Divider />

                  <ScrollWrapper hidden={hidden}>
                    {dropdownItems.length === 0 ? (
                      <div className='flex flex-col items-center justify-center bs-full p-6 gap-2'>
                        <i className='ri-notification-off-line' style={{ fontSize: 48, opacity: 0.3 }} />
                        <Typography color='text.secondary' fontSize='0.85rem'>
                          {t.empty ?? (locale === 'ar' ? 'لا توجد تنبيهات' : 'No notifications')}
                        </Typography>
                      </div>
                    ) : (
                      timeGroups.map(group => (
                        <div key={group.label}>
                          <Typography
                            variant='caption'
                            className='flex pli-4 plb-1'
                            sx={{ fontWeight: 700, color: 'text.disabled', fontSize: '0.7rem', letterSpacing: 0.5 }}
                          >
                            {group.label}
                          </Typography>
                          {group.items.map((notification: NotificationItem) => {
                            const { id, title, titleAr, message, messageAr, createdAt, isRead, notificationType, data } =
                              notification

                            const displayTitle = locale === 'ar' ? titleAr : title
                            const displayMessage = locale === 'ar' ? messageAr : message
                            const parsedData = parseNotificationData(data)
                            const typeStyle = getTypeStyle(notificationType)

                            return (
                              <Box
                                key={id}
                                className={classnames('flex plb-3 pli-4 gap-3 cursor-pointer group')}
                                sx={{
                                  position: 'relative',
                                  transition: 'background 0.15s',
                                  ...(!isRead ? { bgcolor: 'action.selected' } : {}),
                                  '&:hover': { bgcolor: 'action.hover' }
                                }}
                                onClick={() => handleNotificationRowClick(notification)}
                              >
                                <Box
                                  sx={{
                                    position: 'absolute',
                                    left: 0,
                                    top: 0,
                                    bottom: 0,
                                    width: 3,
                                    bgcolor: typeStyle.color,
                                    transition: 'width 0.2s',
                                    opacity: isRead ? 0.3 : 1
                                  }}
                                />
                                <CustomAvatar
                                  skin='light-static'
                                  sx={{
                                    width: 34,
                                    height: 34,
                                    fontSize: 16,
                                    bgcolor: `${typeStyle.color}18`,
                                    color: typeStyle.color,
                                    flexShrink: 0
                                  }}
                                >
                                  <i className={typeStyle.icon} />
                                </CustomAvatar>
                                <Box sx={{ flex: 1, minWidth: 0 }}>
                                  <Typography
                                    sx={{
                                      fontWeight: isRead ? 500 : 700,
                                      fontSize: '0.82rem',
                                      lineHeight: 1.3,
                                      mb: 0.25,
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis',
                                      whiteSpace: 'nowrap'
                                    }}
                                    color='text.primary'
                                  >
                                    {displayTitle}
                                  </Typography>
                                  {displayMessage && (
                                    <Typography
                                      variant='caption'
                                      sx={{
                                        color: 'text.secondary',
                                        display: '-webkit-box',
                                        WebkitLineClamp: 1,
                                        WebkitBoxOrient: 'vertical',
                                        overflow: 'hidden',
                                        mb: 0.5,
                                        fontSize: '0.75rem'
                                      }}
                                    >
                                      {displayMessage}
                                    </Typography>
                                  )}
                                  <Typography
                                    variant='caption'
                                    sx={{ color: 'text.disabled', fontSize: '0.65rem' }}
                                  >
                                    {formatDistanceToNow(new Date(createdAt), {
                                      addSuffix: true,
                                      locale: locale === 'ar' ? ar : enUS
                                    })}
                                  </Typography>
                                </Box>
                                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 1, flexShrink: 0 }}>
                                  <Box
                                    sx={{
                                      width: 7,
                                      height: 7,
                                      borderRadius: '50%',
                                      bgcolor: isRead ? 'transparent' : '#008FFB',
                                      transition: 'background 0.2s',
                                      mt: 0.5
                                    }}
                                  />
                                  {!isRead && (
                                    <Tooltip title={t.markAsRead ?? (locale === 'ar' ? 'تحديد كمقروء' : 'Mark as read')}>
                                      <IconButton
                                        size='small'
                                        onClick={e => handleReadNotification(e, id)}
                                        sx={{
                                          opacity: 0,
                                          transition: 'opacity 0.15s',
                                          width: 22,
                                          height: 22,
                                          '&:hover': { bgcolor: 'action.hover' },
                                          '.group:hover &': { opacity: 0.6 },
                                          '.group:hover &:hover': { opacity: 1 }
                                        }}
                                      >
                                        <i className='ri-check-line' style={{ fontSize: 12 }} />
                                      </IconButton>
                                    </Tooltip>
                                  )}
                                </Box>
                              </Box>
                            )
                          })}
                        </div>
                      ))
                    )}
                  </ScrollWrapper>

                  <Divider />

                  <div className='p-4'>
                    <Button
                      fullWidth
                      variant='contained'
                      size='small'
                      onClick={() => {
                        router.push(getLocalizedUrl('/notifications', locale as Locale))
                        handleClose()
                      }}
                    >
                      {t.viewAll ?? (locale === 'ar' ? 'عرض كل التنبيهات' : 'View All Notifications')}
                    </Button>
                  </div>
                </div>
              </ClickAwayListener>
            </Paper>
          </Fade>
        )}
      </Popper>
    </>
  )
}

export default NotificationDropdown
