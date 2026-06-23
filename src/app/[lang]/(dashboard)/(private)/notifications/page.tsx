// React Query
import { QueryClient, dehydrate } from '@tanstack/react-query'

// Module imports
import { notificationKeys } from '@/modules/notifications/lib/queryKeys'
import { getMyNotifications } from '@/modules/notifications/services/notificationService'

// View Imports
import NotificationsListView from '@views/notifications/NotificationsListView'

export const metadata = {
  title: 'Notifications',
  description: 'View all your notifications'
}

const NotificationsPage = async () => {
  // SSR data prefetch — pre-loads first page into React Query cache
  const queryClient = new QueryClient()

  await queryClient.prefetchQuery({
    queryKey: notificationKeys.list({ page: 1, pageSize: 15 }),
    queryFn: () => getMyNotifications(1, 15)
  })

  return <NotificationsListView dehydratedState={dehydrate(queryClient)} />
}

export default NotificationsPage
