import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  basePath: process.env.BASEPATH,

  async redirects() {
    return [
      {
        source: '/',
        destination: '/ar/dashboards/crm',
        permanent: true,
        locale: false
      },

      {
        source: '/:lang(ar|en)',
        destination: '/:lang/dashboards/crm',
        permanent: true,
        locale: false
      },

      // Redirect /dashboard (singular) to /dashboards/crm (plural)
      {
        source: '/:lang(ar|en)/dashboard',
        destination: '/:lang/dashboards/crm',
        permanent: true,
        locale: false
      },

      {
        source: '/:path((?!ar|en|front-pages|images|api|favicon.ico).*)',
        destination: '/ar/:path*',
        permanent: true,
        locale: false
      }
    ]
  }
}

export default nextConfig
