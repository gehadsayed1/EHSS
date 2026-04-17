import { type NextRequest, NextResponse } from 'next/server'

import { getServerSession } from 'next-auth'

import { authOptions } from '@/libs/auth'

const API_URL = process.env.API_URL || 'http://216.144.248.228/api'

type RouteContext = { params: Promise<{ path: string[] }> }

async function handler(request: NextRequest, context: RouteContext) {
  try {
    const session = await getServerSession(authOptions)
    const { path } = await context.params
    const pathStr = path.join('/')
    const searchParams = request.nextUrl.searchParams.toString()
    const url = `${API_URL}/${pathStr}${searchParams ? `?${searchParams}` : ''}`

    const headers: Record<string, string> = {}

    if (session?.accessToken) {
      headers['Authorization'] = `Bearer ${session.accessToken}`
    }

    const contentType = request.headers.get('content-type')
    const isMultipart = contentType?.includes('multipart/form-data')

    if (!isMultipart) {
      headers['Content-Type'] = 'application/json'
    }

    const init: RequestInit = { method: request.method, headers }

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      init.body = isMultipart ? await request.blob() : await request.text()
    }

    const response = await fetch(url, init)

    const responseContentType = response.headers.get('content-type') ?? ''
    const body = await response.arrayBuffer()

    return new NextResponse(body, {
      status: response.status,
      headers: { 'Content-Type': responseContentType }
    })
  } catch (error) {
    console.error('API proxy error:', error)

    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export const GET = handler
export const POST = handler
export const PUT = handler
export const DELETE = handler
export const PATCH = handler
