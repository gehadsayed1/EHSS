'use client'

// React Imports
import { useState, useEffect, useCallback } from 'react'

// Next Imports
import { useParams, useRouter } from 'next/navigation'

// MUI Imports
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  Divider,
  Button,
  CircularProgress,
  Pagination,
  ToggleButton,
  ToggleButtonGroup,
  IconButton,
  Tooltip,
  Alert
} from '@mui/material'

// Third Party Imports
import { formatDistanceToNow } from 'date-fns'
import { ar, enUS } from 'date-fns/locale'

// Type Imports
import type { NotificationItem, NotificationData } from '@/modules/notifications/types/notification.types'
import type { Locale } from '@configs/i18n'

// Redux
import { useAppDispatch, useAppSelector } from '@/libs/redux/hooks'
import { setNotifications, setUnreadCount, markAsRead, markAllAsRead } from '@/redux-store/slices/notification'

// Service Imports — API calls only
import {
  getMyNotifications,
  getUnreadCount,
  markAsRead as apiMarkAsRead,
  markAllAsRead as apiMarkAllAsRead
} from '@/modules/notifications/services/notificationService'

// Util Imports
import { getLocalizedUrl } from '@/utils/i18n'

// ─── Helpers ──────────────────────────────────────────────────────────────────

const parseData = (dataStr: string): NotificationData => {
  try {
    return JSON.parse(dataStr)
  } catch {
    return {}
  }
}

const getNotificationMeta = (
  type: string
): { icon: string; color: 'primary' | 'success' | 'info' | 'warning' | 'error' } => {
  if (type.includes('CorrectiveAction') || type.includes('Finding'))
    return { icon: 'ri-checkbox-circle-line', color: 'success' }
  if (type.includes('Inspection')) return { icon: 'ri-search-eye-line', color: 'info' }
  if (type.includes('Audit') || type.includes('Finding'))
    return { icon: 'ri-clipboard-check-line', color: 'primary' }
  if (type.includes('SafetyPolicy') || type.includes('Policy'))
    return { icon: 'ri-file-shield-2-line', color: 'warning' }
  if (type.includes('Certificate') || type.includes('Training')) return { icon: 'ri-award-line', color: 'error' }
  if (type.includes('Incident')) return { icon: 'ri-error-warning-line', color: 'error' }

  return { icon: 'ri-notification-3-line', color: 'primary' }
}

const PAGE_SIZE = 15

// ─── Component ────────────────────────────────────────────────────────────────

const NotificationsListView = () => {
  // ── Redux — single source of truth ───────────────────────────────────────
  const dispatch = useAppDispatch()
  const notifications = useAppSelector(s => s.notifications.notifications)
  const unreadCount = useAppSelector(s => s.notifications.unreadCount)
  const totalCount = useAppSelector(s => s.notifications.totalCount)
  const totalPages = useAppSelector(s => s.notifications.totalPages)

  // ── Local UI state — pagination and filter only ───────────────────────────
  const [currentPage, setCurrentPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all')

  // ── Routing / locale ──────────────────────────────────────────────────────
  const { lang: locale } = useParams()
  const router = useRouter()
  const isAr = locale === 'ar'

  // ── Fetch page from API and sync into Redux ───────────────────────────────
  const fetchPage = useCallback(
    async (page: number) => {
      setLoading(true)
      setError(null)

      try {
        const [notificationsRes, count] = await Promise.all([getMyNotifications(page, PAGE_SIZE), getUnreadCount()])

        dispatch(
          setNotifications({
            items: notificationsRes.items,
            totalCount: notificationsRes.totalCount,
            totalPages: notificationsRes.totalPages
          })
        )

        dispatch(setUnreadCount(typeof count === 'number' ? count : 0))
      } catch (err) {
        console.error('[NotificationsListView] Failed to fetch notifications:', err)
        setError(isAr ? 'فشل تحميل التنبيهات' : 'Failed to load notifications')
      } finally {
        setLoading(false)
      }
    },
    [dispatch, isAr]
  )

  // Fetch on mount and on page change
  useEffect(() => {
    fetchPage(currentPage)
  }, [currentPage, fetchPage])

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleFilterChange = (_: React.MouseEvent<HTMLElement>, val: string | null) => {
    if (!val) return
    setFilter(val as 'all' | 'unread' | 'read')
    setCurrentPage(1)
  }

  const handlePageChange = (_: React.ChangeEvent<unknown>, page: number) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleMarkAsRead = async (id: string, clickUrl?: string) => {
    // Optimistic update
    dispatch(markAsRead(id))

    // Fire-and-forget API call
    apiMarkAsRead(id).catch(err => {
      console.error('[NotificationsListView] markAsRead failed:', err)
    })

    if (clickUrl) {
      const safeUrl = clickUrl.startsWith('/') ? clickUrl : `/${clickUrl}`

      router.push(getLocalizedUrl(safeUrl, locale as Locale))
    }
  }

  const handleMarkAllAsRead = async () => {
    // Optimistic update
    dispatch(markAllAsRead())

    // Fire-and-forget API call
    apiMarkAllAsRead().catch(err => {
      console.error('[NotificationsListView] markAllAsRead failed:', err)
    })
  }

  // ── Client-side filter (applied to the current Redux page) ────────────────
  const filtered = notifications.filter(n => {
    if (filter === 'unread') return !n.isRead
    if (filter === 'read') return n.isRead

    return true
  })

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <Box>
      {/* Header */}
      <Box className='flex items-center justify-between flex-wrap gap-4 mbe-6'>
        <Box>
          <Typography variant='h4' className='font-semibold'>
            {isAr ? 'التنبيهات' : 'Notifications'}
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            {isAr ? `${totalCount} تنبيه إجمالي` : `${totalCount} total notifications`}
          </Typography>
        </Box>
        <Box className='flex items-center gap-3'>
          {unreadCount > 0 && (
            <Tooltip title={isAr ? 'تعيين الكل كمقروء' : 'Mark all as read'}>
              <Button
                variant='outlined'
                size='small'
                startIcon={<i className='ri-mail-open-line' />}
                onClick={handleMarkAllAsRead}
              >
                {isAr ? 'تعيين الكل كمقروء' : 'Mark all as read'}
              </Button>
            </Tooltip>
          )}
        </Box>
      </Box>

      {/* Filter Tabs */}
      <Box className='mbe-4'>
        <ToggleButtonGroup value={filter} exclusive onChange={handleFilterChange} size='small'>
          <ToggleButton value='all'>
            {isAr ? 'الكل' : 'All'}
            <Chip label={totalCount} size='small' className='mis-2' />
          </ToggleButton>
          <ToggleButton value='unread'>
            {isAr ? 'غير مقروء' : 'Unread'}
            {unreadCount > 0 && <Chip label={unreadCount} size='small' color='primary' className='mis-2' />}
          </ToggleButton>
          <ToggleButton value='read'>{isAr ? 'مقروء' : 'Read'}</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {/* Content */}
      {loading ? (
        <Box className='flex justify-center items-center' sx={{ minHeight: 300 }}>
          <CircularProgress />
        </Box>
      ) : error ? (
        <Alert severity='error'>{error}</Alert>
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent>
            <Box className='flex flex-col items-center justify-center gap-4 py-16'>
              <i className='ri-notification-off-line text-5xl text-textDisabled' />
              <Typography color='text.secondary'>{isAr ? 'لا توجد تنبيهات' : 'No notifications found'}</Typography>
            </Box>
          </CardContent>
        </Card>
      ) : (
        <Card>
          {filtered.map((notification: NotificationItem, index: number) => {
            const displayTitle = isAr ? notification.titleAr : notification.title
            const displayMessage = isAr ? notification.messageAr : notification.message
            const parsedData = parseData(notification.data)
            const { icon, color } = getNotificationMeta(notification.notificationType)
            const hasClickUrl = !!parsedData.ClickUrl

            return (
              <Box key={notification.id}>
                <Box
                  className={`flex items-start gap-4 p-4 transition-colors ${hasClickUrl ? 'cursor-pointer' : ''} hover:bg-actionHover ${!notification.isRead ? 'bg-primaryLighter' : ''}`}
                  onClick={() => handleMarkAsRead(notification.id, parsedData.ClickUrl)}
                >
                  {/* Icon */}
                  <Box
                    className={`flex items-center justify-center rounded-full min-w-10 h-10 text-${color}`}
                    sx={{ bgcolor: `${color}.lighter` }}
                  >
                    <i className={`${icon} text-xl`} />
                  </Box>

                  {/* Content */}
                  <Box className='flex-1 min-w-0'>
                    <Box className='flex items-start justify-between gap-2'>
                      <Typography
                        variant='body2'
                        className={`font-medium ${!notification.isRead ? 'font-semibold' : ''}`}
                        color='text.primary'
                      >
                        {displayTitle}
                      </Typography>
                      <Box className='flex items-center gap-2 shrink-0'>
                        <Typography variant='caption' color='text.disabled' className='whitespace-nowrap'>
                          {formatDistanceToNow(new Date(notification.createdAt), {
                            addSuffix: true,
                            locale: isAr ? ar : enUS
                          })}
                        </Typography>
                        {!notification.isRead && <Box className='w-2 h-2 rounded-full bg-primary shrink-0' />}
                      </Box>
                    </Box>
                    <Typography variant='caption' color='text.secondary' className='line-clamp-2'>
                      {displayMessage}
                    </Typography>
                    {hasClickUrl && (
                      <Typography variant='caption' color='primary' className='mt-1 flex items-center gap-1'>
                        <i className='ri-arrow-right-line text-xs' />
                        {isAr ? 'عرض التفاصيل' : 'View details'}
                      </Typography>
                    )}
                  </Box>

                  {/* Mark as read button */}
                  {!notification.isRead && (
                    <Tooltip title={isAr ? 'تعيين كمقروء' : 'Mark as read'}>
                      <IconButton
                        size='small'
                        className='opacity-0 group-hover:opacity-100'
                        onClick={e => {
                          e.stopPropagation()
                          handleMarkAsRead(notification.id)
                        }}
                      >
                        <i className='ri-check-line text-sm' />
                      </IconButton>
                    </Tooltip>
                  )}
                </Box>
                {index < filtered.length - 1 && <Divider />}
              </Box>
            )
          })}
        </Card>
      )}

      {/* Pagination */}
      {totalPages > 1 && !loading && (
        <Box className='flex justify-center mt-6'>
          <Pagination
            count={totalPages}
            page={currentPage}
            onChange={handlePageChange}
            color='primary'
            shape='rounded'
            showFirstButton
            showLastButton
          />
        </Box>
      )}
    </Box>
  )
}

export default NotificationsListView
