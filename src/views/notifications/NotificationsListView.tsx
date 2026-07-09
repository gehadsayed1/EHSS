'use client'

import { useState, useMemo, useRef, useEffect } from 'react'

import { useParams, useRouter } from 'next/navigation'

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
  Alert,
  Checkbox,
  Slide,
  Fab
} from '@mui/material'

import { QueryClientProvider, HydrationBoundary } from '@tanstack/react-query'
import { formatDistanceToNow, isToday, isYesterday, isThisWeek } from 'date-fns'
import { ar, enUS } from 'date-fns/locale'

import type { NotificationItem } from '@/modules/notifications/types/notification.types'
import { getTypeStyle, getTypeStyleUnread } from '@/modules/notifications/constants/notificationStyles'
import { getNotificationRedirect, getViewPermissionForType, parseNotificationData } from '@/modules/notifications/utils/notificationRouter'
import type { Locale } from '@configs/i18n'

import { useAppDispatch } from '@/libs/redux/hooks'
import { setUnreadCount } from '@/redux-store/slices/notification'

import { getLocalizedUrl } from '@/utils/i18n'
import { useDictionary } from '@/contexts/DictionaryContext'
import { useAppPermission } from '@/hooks/usePermissions'
import type { AppPermission } from '@/types/smss/permissionsTypes'

import { notificationKeys } from '@/modules/notifications/lib/queryKeys'
import { getNotificationQueryClient } from '@/modules/notifications/lib/queryClient'
import { useNotificationsList, useMarkAsRead, useMarkAllAsRead, useUnreadCount, useTotalAllCount } from '@/modules/notifications/hooks/useNotificationsQuery'

const PAGE_SIZE = 15

const formatTimeGroupLabel = (date: Date, isAr: boolean, dict_t: Record<string, string>) => {
  if (isToday(date)) return dict_t.timeToday ?? (isAr ? 'اليوم' : 'Today')
  if (isYesterday(date)) return dict_t.timeYesterday ?? (isAr ? 'أمس' : 'Yesterday')
  if (isThisWeek(date)) return dict_t.timeThisWeek ?? (isAr ? 'هذا الأسبوع' : 'This Week')

  return dict_t.timeEarlier ?? (isAr ? 'سابقًا' : 'Earlier')
}

interface TimeGroup {
  label: string
  items: NotificationItem[]
}

const groupByTime = (items: NotificationItem[]): TimeGroup[] => {
  const groups: { label: string; items: NotificationItem[] }[] = []
  let today: NotificationItem[] = []
  let yesterday: NotificationItem[] = []
  let thisWeek: NotificationItem[] = []
  let earlier: NotificationItem[] = []

  items.forEach(n => {
    const d = new Date(n.createdAt)

    if (isToday(d)) today.push(n)
    else if (isYesterday(d)) yesterday.push(n)
    else if (isThisWeek(d)) thisWeek.push(n)
    else earlier.push(n)
  })

  if (today.length) groups.push({ label: 'today', items: today })
  if (yesterday.length) groups.push({ label: 'yesterday', items: yesterday })
  if (thisWeek.length) groups.push({ label: 'thisWeek', items: thisWeek })
  if (earlier.length) groups.push({ label: 'earlier', items: earlier })

  return groups
}

const NotificationsListInner = () => {
  const dispatch = useAppDispatch()

  const [currentPage, setCurrentPage] = useState(1)
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all')
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [filterAnimKey, setFilterAnimKey] = useState(0)
  const [batchLoading, setBatchLoading] = useState(false)
  const [batchCount, setBatchCount] = useState(0)

  const { lang: locale } = useParams()
  const router = useRouter()
  const isAr = locale === 'ar'
  const dict = useDictionary()
  const { hasPermission } = useAppPermission()
  const t = (dict as any)?.notifications?.list ?? {}

  const filterParam = filter === 'all' ? undefined : filter === 'unread' ? false : true

  const { data, isLoading, isFetching, error } = useNotificationsList({ page: currentPage, pageSize: PAGE_SIZE, isRead: filterParam })
  const unreadQuery = useUnreadCount()
  const totalAllQuery = useTotalAllCount()
  const markAsReadMutation = useMarkAsRead()
  const markAllAsReadMutation = useMarkAllAsRead()

  const totalCount = totalAllQuery.data ?? data?.totalCount ?? 0
  const totalPages = data?.totalPages ?? 0
  const unreadCount = unreadQuery.data ?? 0

  // Sync unread count from React Query into Redux for the header badge
  const safeUnread = typeof unreadCount === 'number' ? unreadCount : 0
  const prevUnreadRef = useRef(safeUnread)

  useEffect(() => {
    if (prevUnreadRef.current !== safeUnread) {
      dispatch(setUnreadCount(safeUnread))
      prevUnreadRef.current = safeUnread
    }
  }, [safeUnread, dispatch])

  const filtered = useMemo(() => {
    const items = data?.items ?? []

    return items.filter(n => {
      if (filter === 'unread') return !n.isRead
      if (filter === 'read') return n.isRead

      return true
    })
  }, [data?.items, filter])

  const hasUnreadSelected = useMemo(() => {
    if (selectedIds.size === 0) return false

    return (data?.items ?? []).some(n => selectedIds.has(n.id) && !n.isRead)
  }, [selectedIds, data?.items])

  const showBatchFab = filter !== 'read' && (batchLoading || (filter === 'unread' ? selectedIds.size > 0 : selectedIds.size > 0 && hasUnreadSelected))

  const timeGroups = groupByTime(filtered)

  const handleFilterChange = (_: React.MouseEvent<HTMLElement>, val: string | null) => {
    if (!val) return
    setFilter(val as 'all' | 'unread' | 'read')
    setCurrentPage(1)
    setSelectedIds(new Set())
    setFilterAnimKey(k => k + 1)
  }

  const handlePageChange = (_: React.ChangeEvent<unknown>, page: number) => {
    setCurrentPage(page)
    setSelectedIds(new Set())
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleMarkAsRead = (id: string, clickUrl?: string) => {
    markAsReadMutation.mutate({ id, clickUrl })

    if (clickUrl) {
      router.push(getLocalizedUrl(clickUrl.startsWith('/') ? clickUrl : `/${clickUrl}`, locale as Locale))
    }
  }

  const handleNotificationRowClick = (notification: NotificationItem) => {
    const parsedData = parseNotificationData(notification.data)
    markAsReadMutation.mutate({ id: notification.id, clickUrl: parsedData.ClickUrl })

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
    }
  }

  const handleMarkAllAsRead = () => {
    markAllAsReadMutation.mutate()
  }

  const handleBatchMarkAsRead = async () => {
    const ids = (data?.items ?? []).filter(n => selectedIds.has(n.id) && !n.isRead).map(n => n.id)

    if (ids.length === 0) return

    setBatchCount(ids.length)
    setSelectedIds(new Set())
    setBatchLoading(true)

    try {
      await Promise.allSettled(ids.map(id => markAsReadMutation.mutateAsync({ id })))
      getNotificationQueryClient().invalidateQueries({ queryKey: notificationKeys.lists() })
    } finally {
      setBatchLoading(false)
    }
  }

  const toggleSelection = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev)

      if (next.has(id)) next.delete(id)
      else next.add(id)

      return next
    })
  }

  const toggleSelectAll = () => {
    if (selectedIds.size === filtered.length) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(filtered.map(n => n.id)))
    }
  }

  return (
    <Box>
      <Box className='flex items-center justify-between flex-wrap gap-4 mbe-6'>
        <Box>
          <Typography variant='h4' className='font-semibold'>
            {t.title ?? (isAr ? 'التنبيهات' : 'Notifications')}
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            {t.subtitle?.replace('{count}', String(totalCount)) ?? (isAr ? `إجمالي ${totalCount} تنبيه` : `${totalCount} total notifications`)}
          </Typography>
        </Box>
        <Box className='flex items-center gap-3'>
          {unreadCount > 0 && (
            <Tooltip title={t.markAllAsRead ?? (isAr ? 'تعيين الكل كمقروء' : 'Mark all as read')}>
              <Button
                variant='outlined'
                size='small'
                disabled={markAllAsReadMutation.isPending}
                startIcon={
                  markAllAsReadMutation.isPending
                    ? <CircularProgress size={14} sx={{ color: 'inherit' }} />
                    : <i className='ri-mail-open-line' />
                }
                onClick={handleMarkAllAsRead}
              >
                {t.markAllAsRead ?? (isAr ? 'تعيين الكل كمقروء' : 'Mark all as read')}
              </Button>
            </Tooltip>
          )}
        </Box>
      </Box>

      <Box className='mbe-4'>
        <ToggleButtonGroup value={filter} exclusive onChange={handleFilterChange} size='small'>
          <ToggleButton value='all'>
            {t.filterAll ?? (isAr ? 'الكل' : 'All')}
            <Chip label={totalCount} size='small' className='mis-2' />
          </ToggleButton>
          <ToggleButton value='unread'>
            {t.filterUnread ?? (isAr ? 'غير مقروء' : 'Unread')}
            {unreadCount > 0 && <Chip label={unreadCount} size='small' color='primary' className='mis-2' />}
          </ToggleButton>
          <ToggleButton value='read'>{t.filterRead ?? (isAr ? 'مقروء' : 'Read')}</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      {isLoading ? (
        <Box className='flex justify-center items-center' sx={{ minHeight: 300 }}>
          <CircularProgress />
        </Box>
      ) : error ? (
        <Alert severity='error'>{t.error ?? (isAr ? 'فشل تحميل التنبيهات' : 'Failed to load notifications')}</Alert>
      ) : filtered.length === 0 && !isFetching ? (
        <Card>
          <CardContent>
            <Box className='flex flex-col items-center justify-center gap-4 py-16'>
              <i className='ri-notification-off-line text-5xl' style={{ opacity: 0.4 }} />
              <Typography color='text.secondary'>{t.empty ?? (isAr ? 'لا توجد تنبيهات' : 'No notifications found')}</Typography>
            </Box>
          </CardContent>
        </Card>
      ) : filtered.length === 0 && isFetching ? (
        <Box className='flex justify-center items-center' sx={{ minHeight: 300 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Slide in direction='up' key={filterAnimKey} mountOnEnter unmountOnExit>
          <Box>
            {filter !== 'read' && filtered.length > 1 && (
              <Box className='flex items-center gap-2 mbe-2'>
                <Checkbox
                  size='small'
                  indeterminate={selectedIds.size > 0 && selectedIds.size < filtered.length}
                  checked={selectedIds.size === filtered.length}
                  onChange={toggleSelectAll}
                />
                <Typography variant='caption' color='text.secondary'>
                  {selectedIds.size > 0
                    ? t.selected?.replace('{count}', String(selectedIds.size)) ?? (isAr ? `تم اختيار ${selectedIds.size}` : `${selectedIds.size} selected`)
                    : t.selectAll ?? (isAr ? 'اختيار الكل' : 'Select all')}
                </Typography>
              </Box>
            )}

            <Card>
              {timeGroups.map((group, gi) => (
                <Box key={gi}>
                  <Typography
                    className='flex pli-4 plb-2'
                    sx={{ fontWeight: 700, color: 'text.disabled', fontSize: '0.7rem', letterSpacing: 0.5 }}
                  >
                    {formatTimeGroupLabel(new Date(group.items[0].createdAt), isAr, t)}
                  </Typography>
                  {group.items.map((notification: NotificationItem, ni: number) => {
                    const { id, title, titleAr, message, messageAr, createdAt, isRead, notificationType, data } =
                      notification

                    const displayTitle = isAr ? titleAr : title
                    const displayMessage = isAr ? messageAr : message
                    const parsedData = parseNotificationData(data)
                    const { icon, color } = isRead ? getTypeStyle(notificationType) : getTypeStyleUnread(notificationType)
                    const hasClickUrl = !!parsedData.ClickUrl
                    const isSelected = selectedIds.has(id)

                    return (
                      <Box key={id}>
                        <Box
                          className='flex items-start gap-3 pli-4 plb-3 transition-colors group'
                          sx={{ position: 'relative', bgcolor: isRead ? undefined : 'action.hover', opacity: isRead ? 0.6 : 1 }}
                        >
                          <Box
                            sx={{
                              position: 'absolute',
                              insetInlineStart: 0,
                              insetBlockStart: 0,
                              inlineSize: 3,
                              blockSize: '100%',
                              bgcolor: color,
                              opacity: isRead ? 0.35 : 0.5
                            }}
                          />
                          {filter !== 'read' && (
                            <Checkbox
                              size='small'
                              checked={isSelected}
                              onChange={() => toggleSelection(id)}
                              sx={{ mt: 0.5 }}
                            />
                          )}
                          <Box
                            className={`flex items-center justify-center rounded-full min-w-9 h-9 shrink-0`}
                            sx={{ bgcolor: `${color}20` }}
                            onClick={() => handleNotificationRowClick(notification)}
                          >
                            <i className={`${icon} text-lg`} style={{ color }} />
                          </Box>
                          <Box
                            className='flex-1 min-w-0'
                            sx={{ cursor: hasClickUrl ? 'pointer' : undefined }}
                            onClick={() => handleNotificationRowClick(notification)}
                          >
                            <Box className='flex items-start justify-between gap-2'>
                              <Typography
                                variant='body2'
                                className={isRead ? '' : 'font-semibold'}
                                color='text.primary'
                              >
                                {displayTitle}
                              </Typography>
                              <Box className='flex items-center gap-2 shrink-0'>
                                <Typography variant='caption' color='text.disabled' className='whitespace-nowrap'>
                                  {formatDistanceToNow(new Date(createdAt), {
                                    addSuffix: true,
                                    locale: isAr ? ar : enUS
                                  })}
                                </Typography>
                                {!isRead && <Box className='w-2 h-2 rounded-full bg-primary shrink-0' />}
                              </Box>
                            </Box>
                            <Typography variant='caption' color='text.secondary' className='line-clamp-2'>
                              {displayMessage}
                            </Typography>
                            <Box className='flex items-center gap-2 mt-1'>
                              {hasClickUrl && (
                                <Typography variant='caption' color='primary' className='flex items-center gap-1'>
                                  <i className='ri-external-link-line text-xs' />
                                  {t.viewDetails ?? (isAr ? 'عرض التفاصيل' : 'View details')}
                                </Typography>
                              )}
                              <Chip
                                label={notificationType}
                                size='small'
                                sx={{ height: 18, fontSize: '0.65rem', color, bgcolor: `${color}18`, fontWeight: 500 }}
                              />
                            </Box>
                          </Box>
                          {!isRead && (
                            <Tooltip title={t.markAsRead ?? (isAr ? 'تعيين كمقروء' : 'Mark as read')}>
                              <IconButton
                                size='small'
                                className='opacity-0 group-hover:opacity-100'
                                onClick={e => {
                                  e.stopPropagation()
                                  handleMarkAsRead(id)
                                }}
                              >
                                <i className='ri-check-line text-sm' />
                              </IconButton>
                            </Tooltip>
                          )}
                        </Box>
                        {ni < group.items.length - 1 && <Divider />}
                      </Box>
                    )
                  })}
                </Box>
              ))}
            </Card>

            <Slide in={showBatchFab} direction='up' mountOnEnter unmountOnExit>
              <Fab
                variant='extended'
                size='medium'
                color='primary'
                onClick={handleBatchMarkAsRead}
                disabled={batchLoading}
                sx={{ position: 'fixed', bottom: 24, insetInlineEnd: 24 }}
              >
                {batchLoading ? (
                  <CircularProgress size={18} sx={{ color: 'inherit', mr: 1 }} />
                ) : (
                  <i className='ri-check-double-line mis-1' />
                )}
                {t.markSelectedAsRead ?? (isAr ? 'تعيين كمقروء' : 'Mark as read')}
                <Chip
                  label={batchLoading ? batchCount : selectedIds.size}
                  size='small'
                  sx={{ ml: 1, bgcolor: 'rgba(255,255,255,0.2)', color: 'inherit' }}
                />
              </Fab>
            </Slide>
          </Box>
        </Slide>
      )}

      {totalPages > 1 && !isLoading && (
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

const NotificationsListView = ({ dehydratedState }: { dehydratedState?: any }) => (
  <QueryClientProvider client={getNotificationQueryClient()}>
    <HydrationBoundary state={dehydratedState}>
      <NotificationsListInner />
    </HydrationBoundary>
  </QueryClientProvider>
)

export default NotificationsListView
