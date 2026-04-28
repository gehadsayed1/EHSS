/* 'use client'
import { useEffect, useState } from 'react'

import * as signalR from '@microsoft/signalr'

import { useDispatch } from 'react-redux'

import { useSession } from 'next-auth/react'

import { addNotification } from '@/redux-store/slices/notification'

export const useNotifications = () => {
  const [connection, setConnection] = useState<signalR.HubConnection | null>(null)
  const [notifications, setNotifications] = useState<any[]>([])
  const dispatch = useDispatch()
  const { data: session } = useSession()

  useEffect(() => {
    if (!session?.accessToken) return

    const newConnection = new signalR.HubConnectionBuilder()
      .withUrl(`${process.env.NEXT_PUBLIC_DATABASE_URL}/SSMS/notificationHub?access_token=${session?.accessToken}`, {
        withCredentials: true,
        transport:
          signalR.HttpTransportType.WebSockets |
          signalR.HttpTransportType.ServerSentEvents |
          signalR.HttpTransportType.LongPolling
      })
      .withAutomaticReconnect()
      .build()

    setConnection(newConnection)
  }, [session?.accessToken])

  useEffect(() => {
    if (!connection) return

    if (connection.state === signalR.HubConnectionState.Disconnected) {
      connection
        .start()
        .then(() => console.log('Connected!'))
        .catch(err => console.error('Connection failed: ', err))
    }

    const handler = (data: any) => {
      dispatch(addNotification(data))
    }

    connection.on('ReceiveNotification', handler)

    return () => {
      connection.off('ReceiveNotification', handler)
      connection.stop()
    }
  }, [connection])

  return { notifications }
}
 */

'use client'
import { useEffect, useState } from 'react'

import * as signalR from '@microsoft/signalr'

import { useDispatch } from 'react-redux'

import { useSession } from 'next-auth/react'

import { addNotification, setConnectionStatus } from '@/redux-store/slices/notification'

export const useNotifications = (onNotificationReceived?: (data: any) => void) => {
  const [connection, setConnection] = useState<signalR.HubConnection | null>(null)
  const dispatch = useDispatch()
  const { data: session } = useSession()

  useEffect(() => {
    if (!session?.accessToken) return

    const newConnection = new signalR.HubConnectionBuilder()
      .withUrl(`${process.env.NEXT_PUBLIC_DATABASE_URL}/notificationHub`, {
        accessTokenFactory: () => session?.accessToken ?? '',
        withCredentials: true

        // transport: signalR.HttpTransportType.WebSockets // Removed to allow fallback to Long Polling / SSE
      })
      .withAutomaticReconnect()
      .build()

    setConnection(newConnection)

    return () => {
      newConnection.stop()
    }
  }, [session?.accessToken])

  useEffect(() => {
    if (!connection) return

    if (connection.state === signalR.HubConnectionState.Disconnected) {
      connection
        .start()
        .then(() => {
          console.log('Connected to Notification Hub!')
          dispatch(setConnectionStatus(true))
        })
        .catch(err => console.error('Connection failed: ', err))
    }

    const handler = (data: any) => {
      dispatch(addNotification(data))

      if (onNotificationReceived) {
        onNotificationReceived(data)
      }
    }

    connection.on('ReceiveNotification', handler)

    return () => {
      connection.off('ReceiveNotification', handler)
    }
  }, [connection, dispatch, onNotificationReceived])

  return { connection }
}
