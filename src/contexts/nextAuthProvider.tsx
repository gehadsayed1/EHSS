'use client'

// Third-party Imports
import { SessionProvider } from 'next-auth/react'
import type { SessionProviderProps } from 'next-auth/react'

export const NextAuthProvider = ({ children, ...rest }: SessionProviderProps) => {
  return (
    <SessionProvider
      refetchOnWindowFocus={false}
      refetchInterval={5 * 60} // re-check session every 5 minutes instead of on every focus
      {...rest}
    >
      {children}
    </SessionProvider>
  )
}
