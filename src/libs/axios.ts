import axios from 'axios'
import { getSession } from 'next-auth/react'
import { getServerSession } from 'next-auth'
import { authOptions } from './auth'

const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

axiosInstance.interceptors.request.use(async config => {
  // Try server-side session first (for server components)
  let session = await getServerSession(authOptions)
  
  // If no server session, try client-side session (for client components)
  if (!session) {
    session = await getSession()
  }

  if (session?.accessToken) {
    config.headers.Authorization = `Bearer ${session.accessToken}`
  }

  return config
})

export default axiosInstance
