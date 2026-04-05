import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

export default withAuth(
  function middleware(req) {
    // If user is not authenticated and trying to access private routes
    if (!req.nextauth.token && req.nextUrl.pathname.startsWith('/ar/apps/training')) {
      const url = req.nextUrl.clone()
      url.pathname = '/ar/unauthorized'
      return NextResponse.rewrite(url)
    }
    
    if (!req.nextauth.token && req.nextUrl.pathname.startsWith('/en/apps/training')) {
      const url = req.nextUrl.clone()
      url.pathname = '/en/unauthorized'
      return NextResponse.rewrite(url)
    }

    if (!req.nextauth.token && req.nextUrl.pathname.startsWith('/ar/apps/risk')) {
      const url = req.nextUrl.clone()
      url.pathname = '/ar/unauthorized'
      return NextResponse.rewrite(url)
    }
    
    if (!req.nextauth.token && req.nextUrl.pathname.startsWith('/en/apps/risk')) {
      const url = req.nextUrl.clone()
      url.pathname = '/en/unauthorized'
      return NextResponse.rewrite(url)
    }

    return NextResponse.next()
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token
    },
  }
)

export const config = {
  matcher: [
    '/(dashboard)/(private)/:path*',
    '/api/training/:path*',
    '/api/risk/:path*'
  ]
}
