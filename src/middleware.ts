import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl

    // ── Training routes ──────────────────────────────────────────────────────
    if (!req.nextauth.token && pathname.startsWith('/ar/apps/training')) {
      const url = req.nextUrl.clone()
      url.pathname = '/ar/unauthorized'
      return NextResponse.rewrite(url)
    }

    if (!req.nextauth.token && pathname.startsWith('/en/apps/training')) {
      const url = req.nextUrl.clone()
      url.pathname = '/en/unauthorized'
      return NextResponse.rewrite(url)
    }

    // ── Risk routes — legacy apps/risk/* ─────────────────────────────────────
    if (!req.nextauth.token && pathname.startsWith('/ar/apps/risk')) {
      const url = req.nextUrl.clone()
      url.pathname = '/ar/unauthorized'
      return NextResponse.rewrite(url)
    }

    if (!req.nextauth.token && pathname.startsWith('/en/apps/risk')) {
      const url = req.nextUrl.clone()
      url.pathname = '/en/unauthorized'
      return NextResponse.rewrite(url)
    }

    // ── Risk routes — new risk-management/* ──────────────────────────────────
    if (!req.nextauth.token && pathname.startsWith('/ar/risk-management')) {
      const url = req.nextUrl.clone()
      url.pathname = '/ar/unauthorized'
      return NextResponse.rewrite(url)
    }

    if (!req.nextauth.token && pathname.startsWith('/en/risk-management')) {
      const url = req.nextUrl.clone()
      url.pathname = '/en/unauthorized'
      return NextResponse.rewrite(url)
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
    // Legacy dashboard private routes
    '/(dashboard)/(private)/:path*',
    // API routes
    '/api/training/:path*',
    '/api/risk/:path*',
    // Risk module — both legacy and new paths (all locales)
    '/en/apps/risk/:path*',
    '/ar/apps/risk/:path*',
    '/en/risk-management/:path*',
    '/ar/risk-management/:path*',
    // Training module
    '/en/apps/training/:path*',
    '/ar/apps/training/:path*'
  ]
}
