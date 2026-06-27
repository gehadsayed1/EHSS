import { NextResponse } from 'next/server'

import { withAuth } from 'next-auth/middleware'

export default withAuth(
  function middleware(req) {
    // Inject the current pathname as a request header so that
    // generateMetadata in layout.tsx can read it without client JS.
    const requestHeaders = new Headers(req.headers)

    requestHeaders.set('x-pathname', req.nextUrl.pathname)

    return NextResponse.next({ request: { headers: requestHeaders } })
  },
  {
    callbacks: {
      authorized: ({ token }) => {
        if (!token) return false

        // If previous refresh attempts failed, force re-login
        if (token.error === 'RefreshAccessTokenError') return false

        // Block expired tokens from rendering SSR (avoids 401 serverFetch errors)
        if (token.accessTokenExpires && Date.now() > (token.accessTokenExpires as number)) {
          return false
        }

        return true
      }
    }
  }
)

export const config = {
  matcher: [
    // Match all pages under /ar/ and /en/ except static files, api routes, and Next internals
    '/(ar|en)/((?!api|_next/static|_next/image|favicon.ico|images|assets|login|register|forgot-password|unauthorized).*)'
  ]
}
