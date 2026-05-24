import axios from 'axios'
import { getSession } from 'next-auth/react'
import { getServerSession } from 'next-auth'

import { authOptions } from './auth'

const serverBaseURL = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? ''

const axiosInstance = axios.create({
  baseURL: serverBaseURL,
  headers: {
    'Content-Type': 'application/json'
  }
})

axiosInstance.interceptors.request.use(async config => {
  // Browser: call same-origin `/api/...` proxy (see `src/app/api/[...path]/route.ts`) so requests are not blocked by CORS.
  if (typeof window !== 'undefined') {
    const raw = config.url ?? ''
    const path = raw.startsWith('/') ? raw : `/${raw}`

    config.baseURL = ''

    if (path.toLowerCase().includes('register')) {
      config.url = `/api/register-proxy`
    } else {
      config.url = `/api${path}`
    }
  }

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

  // Instance default is JSON; FormData needs browser-set multipart boundary.
  if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
    delete config.headers['Content-Type']
  }

  return config
})

export default axiosInstance
