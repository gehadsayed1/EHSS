import { NextResponse } from 'next/server'

import { withAuth } from 'next-auth/middleware'

export default withAuth(
  function middleware(req) {
    if (!req.nextauth.token) {
      const { pathname } = req.nextUrl
      const locale = pathname.startsWith('/ar/') ? 'ar' : 'en'


return NextResponse.redirect(new URL(`/${locale}/unauthorized`, req.url))
    }


return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token
    }
  }
)

export const config = {
  matcher: [
    '/(dashboard)/(private)/:path*',
    '/api/training/:path*',
    '/api/risk/:path*',
    '/en/apps/risk/:path*',
    '/ar/apps/risk/:path*',
    '/en/risk-management/:path*',
    '/ar/risk-management/:path*',
    '/en/apps/training/:path*',
    '/ar/apps/training/:path*',
    '/en/training/:path*',
    '/ar/training/:path*'
  ]
}
