'use client'

// React Imports
import { useRef, useState } from 'react'
import type { MouseEvent, ReactNode } from 'react'

// Next Imports
import { useParams, useRouter } from 'next/navigation'

// MUI Imports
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
import type { Theme } from '@mui/material/styles'

// Third Party Components
import classnames from 'classnames'
import PerfectScrollbar from 'react-perfect-scrollbar'
import { formatDistanceToNow } from 'date-fns'
import { ar, enUS } from 'date-fns/locale'

// Type Imports
import type { ThemeColor } from '@core/types'
import type { CustomAvatarProps } from '@core/components/mui/Avatar'
import type { NotificationItem, NotificationData } from '@/modules/notifications/types/notification.types'
import type { Locale } from '@configs/i18n'

// Component Imports
import CustomAvatar from '@core/components/mui/Avatar'

// Config Imports
import themeConfig from '@configs/themeConfig'

// Hook Imports
import { useSettings } from '@core/hooks/useSettings'
import { useAppDispatch, useAppSelector } from '@/libs/redux/hooks'

// Redux actions
import { markAsRead, markAllAsRead } from '@/redux-store/slices/notification'

// Service Imports — only for API calls, NOT for state
import {
  markAsRead as apiMarkAsRead,
  markAllAsRead as apiMarkAllAsRead
} from '@/modules/notifications/services/notificationService'

// Util Imports
import { getLocalizedUrl } from '@/utils/i18n'

// ─── Helpers ──────────────────────────────────────────────────────────────────

const ScrollWrapper = ({ children, hidden }: { children: ReactNode; hidden: boolean }) => {
  if (hidden) {
    return <div className='overflow-x-hidden bs-full'>{children}</div>
  } else {
    return (
      <PerfectScrollbar className='bs-full' options={{ wheelPropagation: false, suppressScrollX: true }}>
        {children}
      </PerfectScrollbar>
    )
  }
}

const getAvatar = (params: {
  notificationType: string
  avatarColor?: ThemeColor
  avatarSkin?: CustomAvatarProps['skin']
}) => {
  const { notificationType, avatarColor, avatarSkin } = params

  let icon = 'ri-notification-3-line'
  let color: ThemeColor = avatarColor || 'primary'

  if (notificationType.includes('CorrectiveAction')) {
    icon = 'ri-checkbox-circle-line'
    color = 'success'
  } else if (notificationType.includes('Inspection')) {
    icon = 'ri-search-eye-line'
    color = 'info'
  } else if (notificationType.includes('SafetyPolicy')) {
    icon = 'ri-file-shield-2-line'
    color = 'warning'
  } else if (notificationType.includes('Incident')) {
    icon = 'ri-error-warning-line'
    color = 'error'
  } else if (notificationType.includes('Audit') || notificationType.includes('Finding')) {
    icon = 'ri-clipboard-check-line'
    color = 'primary'
  }

  return (
    <CustomAvatar color={color} skin={avatarSkin || 'light-static'}>
      <i className={icon} />
    </CustomAvatar>
  )
}

const parseNotificationData = (dataStr: string): NotificationData => {
  try {
    return JSON.parse(dataStr)
  } catch {
    return {}
  }
}

// ─── Component ────────────────────────────────────────────────────────────────

const NotificationDropdown = () => {
  // ── UI-only state (open/close) ────────────────────────────────────────────
  const [open, setOpen] = useState(false)

  // ── Redux — single source of truth ───────────────────────────────────────
  const dispatch = useAppDispatch()
  const notifications = useAppSelector(s => s.notifications.notifications)
  const unreadCount = useAppSelector(s => s.notifications.unreadCount)

  // ── Routing / locale ──────────────────────────────────────────────────────
  const { lang: locale } = useParams()
  const router = useRouter()
  const hidden = useMediaQuery((theme: Theme) => theme.breakpoints.down('lg'))
  const isSmallScreen = useMediaQuery((theme: Theme) => theme.breakpoints.down('sm'))
  const { settings } = useSettings()

  // ── Refs ──────────────────────────────────────────────────────────────────
  const anchorRef = useRef<HTMLButtonElement>(null)
  const ref = useRef<HTMLDivElement | null>(null)

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleClose = () => setOpen(false)
  const handleToggle = () => setOpen(prev => !prev)

  const handleReadNotification = async (event: MouseEvent<HTMLElement>, id: string, clickUrl?: string) => {
    event.stopPropagation()

    // Optimistic update — Redux is the source of truth
    dispatch(markAsRead(id))

    // Fire-and-forget API call
    apiMarkAsRead(id).catch(err => {
      if (process.env.NODE_ENV === 'development') {
        console.error('[NotificationsDropdown] markAsRead failed:', err)
      }
    })

    if (clickUrl) {
      const safeUrl = clickUrl.startsWith('/') ? clickUrl : `/${clickUrl}`

      router.push(getLocalizedUrl(safeUrl, locale as Locale))
      handleClose()
    }
  }

  const handleReadAllNotifications = async () => {
    // Optimistic update
    dispatch(markAllAsRead())

    // Fire-and-forget API call
    apiMarkAllAsRead().catch(err => {
      if (process.env.NODE_ENV === 'development') {
        console.error('[NotificationsDropdown] markAllAsRead failed:', err)
      }
    })
  }

  // ── Render ────────────────────────────────────────────────────────────────

  // Show only the 10 most recent in the dropdown
  const dropdownItems = notifications.slice(0, 10)

  return (
    <>
      <IconButton ref={anchorRef} onClick={handleToggle} className='!text-textPrimary' suppressHydrationWarning>
        <Badge
          color='error'
          className='cursor-pointer'
          badgeContent={unreadCount > 99 ? '99+' : unreadCount}
          invisible={unreadCount === 0}
          anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        >
          <i className='ri-notification-2-line' />
        </Badge>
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
                  {/* Header */}
                  <div className='flex items-center justify-between plb-2 pli-4 is-full gap-4'>
                    <Typography variant='h5' className='flex-auto'>
                      {locale === 'ar' ? 'التنبيهات' : 'Notifications'}
                    </Typography>
                    {unreadCount > 0 && (
                      <Chip
                        size='small'
                        variant='tonal'
                        color='primary'
                        label={locale === 'ar' ? `${unreadCount} جديد` : `${unreadCount} New`}
                      />
                    )}
                    <Tooltip
                      title={locale === 'ar' ? 'تعيين الكل كمقروء' : 'Mark all as read'}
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

                  {/* List */}
                  <ScrollWrapper hidden={hidden}>
                    {dropdownItems.length === 0 ? (
                      <div className='flex items-center justify-center bs-full p-6'>
                        <Typography color='text.secondary'>
                          {locale === 'ar' ? 'لا توجد تنبيهات' : 'No notifications'}
                        </Typography>
                      </div>
                    ) : (
                      dropdownItems.map((notification: NotificationItem, index: number) => {
                        const { id, title, titleAr, message, messageAr, createdAt, isRead, notificationType, data } =
                          notification

                        const displayTitle = locale === 'ar' ? titleAr : title
                        const displayMessage = locale === 'ar' ? messageAr : message
                        const parsedData = parseNotificationData(data)

                        return (
                          <div
                            key={id}
                            className={classnames('flex plb-3 pli-4 gap-3 cursor-pointer hover:bg-actionHover group', {
                              'border-be': index !== dropdownItems.length - 1,
                              'bg-actionSelected': !isRead
                            })}
                            onClick={e => handleReadNotification(e, id, parsedData.ClickUrl)}
                          >
                            {getAvatar({ notificationType })}
                            <div className='flex flex-col flex-auto'>
                              <Typography className='font-medium mbe-1' color='text.primary'>
                                {displayTitle}
                              </Typography>
                              <Typography variant='caption' color='text.secondary' className='mbe-2 line-clamp-2'>
                                {displayMessage}
                              </Typography>
                              <Typography variant='caption' className='text-[10px]'>
                                {formatDistanceToNow(new Date(createdAt), {
                                  addSuffix: true,
                                  locale: locale === 'ar' ? ar : enUS
                                })}
                              </Typography>
                            </div>
                            <div className='flex flex-col items-end gap-2.5'>
                              <Badge
                                variant='dot'
                                color={isRead ? 'secondary' : 'primary'}
                                className={classnames('mbs-1 mie-1', {
                                  'invisible group-hover:visible': isRead
                                })}
                              />
                            </div>
                          </div>
                        )
                      })
                    )}
                  </ScrollWrapper>

                  <Divider />

                  {/* Footer */}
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
                      {locale === 'ar' ? 'عرض كل التنبيهات' : 'View All Notifications'}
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
