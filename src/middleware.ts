import { NextResponse } from 'next/server'

import { withAuth } from 'next-auth/middleware'

export default withAuth(
  function middleware(req) {
    if (!req.nextauth.token) {
      const { pathname } = req.nextUrl
      const locale = pathname.startsWith('/ar/') ? 'ar' : 'en'

      return NextResponse.redirect(new URL(`/${locale}/unauthorized`, req.url))
    }

    // Inject the current pathname as a request header so that
    // generateMetadata in layout.tsx can read it without client JS.
    const requestHeaders = new Headers(req.headers)
    requestHeaders.set('x-pathname', req.nextUrl.pathname)

    return NextResponse.next({ request: { headers: requestHeaders } })
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token
    }
  }
)

export const config = {
  matcher: [
    // Match all pages under /ar/ and /en/ except static files, api routes, and Next internals
    '/(ar|en)/((?!api|_next/static|_next/image|favicon.ico|images|assets).*)'
  ]
}
