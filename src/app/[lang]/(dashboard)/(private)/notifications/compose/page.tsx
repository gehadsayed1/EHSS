import { redirect } from 'next/navigation'

import { getServerSession } from 'next-auth'

import { authOptions } from '@/libs/auth'

import NotificationComposerView from '@views/notifications/NotificationComposerView'

export const metadata = {
  title: 'Send Notification',
  description: 'Create and send a notification'
}

const ComposePage = async () => {
  const session = await getServerSession(authOptions)
  const roles = (session?.user?.roles ?? []) as string[]

  if (!roles.includes('Admin')) {
    redirect('/unauthorized')
  }

  return <NotificationComposerView />
}

export default ComposePage
