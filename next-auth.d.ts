import type { DefaultSession } from 'next-auth'
import NextAuth from 'next-auth'
import { JWT } from 'next-auth/jwt'

declare module 'next-auth' {
  interface Session {
    accessToken?: string
    user: {
      id?: string
      fullName?: string
      fullNameAr?: string
      departmentId?: string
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
    } & DefaultSession['user']
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    accessToken?: string
    id?: string
    fullName?: string
    fullNameAr?: string
    departmentId?: string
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
  }
}
