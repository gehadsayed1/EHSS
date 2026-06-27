// 1. التأكد من الـ Import (لازم يكون CredentialsProvider بالـ s)
import CredentialsProvider from 'next-auth/providers/credentials'
import GoogleProvider from 'next-auth/providers/google'
import { PrismaAdapter } from '@auth/prisma-adapter'
import { PrismaClient } from '@prisma/client'
import type { NextAuthOptions } from 'next-auth'
import type { Adapter } from 'next-auth/adapters'

const prisma = new PrismaClient()

async function refreshAccessToken(token: any) {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/Auth/refresh-token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        refreshToken: token.refreshToken
      })
    })

    const refreshedTokens = await response.json()

    if (!response.ok) throw refreshedTokens

    console.log(refreshedTokens)

    return {
      ...token,
      accessToken: refreshedTokens.data.token,
      accessTokenExpires: Date.parse(refreshedTokens.data.expiresAt),
      refreshToken: refreshedTokens.data.refreshToken ?? token.refreshToken,
      error: null
    }
  } catch (error) {
    console.log('Error refreshing access token', error)

    return {
      ...token,
      error: 'RefreshAccessTokenError'
    }
  }
}

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,

  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {},
      async authorize(credentials) {
        const { email, password } = credentials as { email: string; password: string }

        console.log(`${process.env.NEXT_PUBLIC_API_URL}/Auth/login`)

        try {
          const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/Auth/login`, {
            method: 'POST',
            body: JSON.stringify({ email, password }),
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' }
          })

          // Check if response is OK and has content
          if (!res.ok) {
            console.log(`Authentication failed with status: ${res.status}`)

            return null
          }

          // Check if the response is actually JSON before parsing
          const contentType = res.headers.get('content-type')

          if (!contentType || !contentType.includes('application/json')) {
            console.log('Response is not JSON, content-type:', contentType)

            return null
          }

          const user = await res.json()

          if (res.status === 401) {
            //throw new Error(JSON.stringify(user))
            console.log(res)
          }

          if (res.ok && user) {
            console.log('user', user)

            return user
          }

          return null
        } catch (e: any) {
          //throw new Error(e.message)
          console.log('Authentication error:', e)

          return null
        }
      }
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string
    })
  ],

  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60
  },

  pages: {
    signIn: '/login'
  },

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        const apiResponse = user as any
        const userData = (user as any).user || user

        token.accessToken = (user as any).token
        token.accessTokenExpires = Date.parse(apiResponse.expiresAt ?? apiResponse.expires)
        token.refreshToken = apiResponse.refreshToken
        token.id = userData.id
        token.email = userData.email
        token.fullName = userData.fullName
        token.fullNameAr = userData.fullNameAr
        token.departmentId = userData.departmentId
        token.departmentName = userData.departmentName
        token.departmentNameAr = userData.departmentNameAr
        token.siteId = userData.siteId
        token.siteName = userData.siteName
        token.siteNameAr = userData.siteNameAr
        token.jobTitle = userData.jobTitle
        token.jobTitleAr = userData.jobTitleAr
        token.employeeId = userData.employeeId
        token.gender = userData.gender
        token.roles = userData.roles
        token.permissions = userData.permissions
      }

      if (Date.now() < (token.accessTokenExpires as number) - 30 * 1000) {
        return token
      }

      // 3. لو الـ Token انتهى، نجدده
      return refreshAccessToken(token)
    },

    async session({ session, token }) {
      if (token) {
        session.accessToken = token.accessToken
        session.accessTokenExpires = token.accessTokenExpires
        session.refreshToken = token.refreshToken
        session.error = token.error
        session.user = {
          ...session.user,
          id: token.id,
          fullName: token.fullName,
          fullNameAr: token.fullNameAr,
          departmentId: token.departmentId,
          departmentName: token.departmentName,
          departmentNameAr: token.departmentNameAr,
          siteId: token.siteId,
          siteName: token.siteName,
          siteNameAr: token.siteNameAr,
          jobTitle: token.jobTitle,
          jobTitleAr: token.jobTitleAr,
          employeeId: token.employeeId,
          gender: token.gender,
          roles: token.roles,
          permissions: token.permissions
        }
      }

      return session
    },

    async redirect({ url, baseUrl }) {
      // Allows relative callback URLs
      if (url.startsWith('/')) return `${baseUrl}${url}`

      // Allows callback URLs on the same origin
      else if (new URL(url).origin === baseUrl) return url

      // PHASE 2: restore `${baseUrl}/dashboards/dashboard`
      return `${baseUrl}/dashboards/business`
    }
  }
}
