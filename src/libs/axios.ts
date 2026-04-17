import axios from 'axios'
import { getSession } from 'next-auth/react'
import { getServerSession } from 'next-auth'

import { authOptions } from './auth'

const isServer = typeof window === 'undefined'

const axiosInstance = axios.create({
  baseURL: isServer ? process.env.API_URL : '/api',
  headers: {
    'Content-Type': 'application/json'
  }
})

axiosInstance.interceptors.request.use(async config => {
  let session

  if (typeof window === 'undefined') {
    // Server-side
    session = await getServerSession(authOptions)
  } else {
    // Client-side
    session = await getSession()
  }

  if (session?.accessToken) {
    config.headers.Authorization = `Bearer ${session.accessToken}`
  }

  return config
})

export default axiosInstance
