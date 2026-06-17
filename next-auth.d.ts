import type { DefaultSession } from 'next-auth'
import NextAuth from 'next-auth'
import { JWT } from 'next-auth/jwt'

declare module 'next-auth' {
  interface Session {
    accessToken?: string
    refreshToken?: string
    accessTokenExpires?: number // خليه number عشان الحسابات
    error?: 'RefreshAccessTokenError' // بنستخدم دي لمراقبة فشل الريفريش
    user: {
      id?: string
      fullName?: string
      fullNameAr?: string
      departmentId?: string | null
      departmentName?: string | null
      departmentNameAr?: string | null
      siteId?: string | null
      siteName?: string | null
      siteNameAr?: string | null
      jobTitle?: string | null
      jobTitleAr?: string | null
      employeeId?: string | null
      gender?: number
      roles?: string[]
      permissions?: string[]
    } & DefaultSession['user']
  }

  // ده بيساعدك في الـ authorize function
  interface User {
    id?: string
    token?: string
    refreshToken?: string
    expiresAt?: string
    user?: any // البيانات اللي راجعة من الـ Backend
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    accessToken?: string
    refreshToken?: string
    accessTokenExpires?: number // Timestamp بالـ milliseconds
    error?: 'RefreshAccessTokenError'
    id?: string
    fullName?: string
    fullNameAr?: string
    departmentId?: string | null
    departmentName?: string | null
    departmentNameAr?: string | null
    siteId?: string | null
    siteName?: string | null
    siteNameAr?: string | null
    jobTitle?: string | null
    jobTitleAr?: string | null
    employeeId?: string | null
    gender?: number
    roles?: string[]
    permissions?: string[]
  }
}
