import NotificationPreferencesView from '@views/notifications/NotificationPreferencesView'

export const metadata = {
  title: 'Notification Preferences',
  description: 'Customize your notification preferences'
}

const PreferencesPage = async () => {
  return <NotificationPreferencesView />
}

export default PreferencesPage
