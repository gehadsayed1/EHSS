import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  basePath: process.env.BASEPATH,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'project.demo.uvix10.com',
        pathname: '/**'
      }
    ]
  },
  async redirects() {
    return [
      {
        source: '/',
        destination: '/ar/dashboards/dashboard',
        permanent: false,
        locale: false
      },

      {
        source: '/:lang(ar|en)',
        destination: '/:lang/dashboards/dashboard',
        permanent: false,
        locale: false
      },

      {
        source: '/:lang(ar|en)/dashboard',
        destination: '/:lang/dashboards/dashboard',
        permanent: false,
        locale: false
      },

      {
        source: '/:path((?!ar|en|front-pages|images|api|favicon.ico).*)',
        destination: '/ar/:path*',
        permanent: false,
        locale: false
      }
    ]
  }
}

export default nextConfig
