import { type NextRequest, NextResponse } from 'next/server'

import { getServerSession } from 'next-auth'

import { authOptions } from '@/libs/auth'

type RouteContext = { params: Promise<{ path: string[] }> }

async function handler(request: NextRequest, context: RouteContext) {
  try {
    const API_URL = process.env.API_URL || 'http://216.144.248.228/api'
    const session = await getServerSession(authOptions)
    const { path } = await context.params
    const pathStr = path.join('/')
    const searchParams = request.nextUrl.searchParams.toString()
    const url = `${API_URL}/${pathStr}${searchParams ? `?${searchParams}` : ''}`

    console.log(`[API Proxy] ${request.method} ${url}`)

    const headers: Record<string, string> = {}

    if (session?.accessToken) {
      headers['Authorization'] = `Bearer ${session.accessToken}`
    }

    const contentType = request.headers.get('content-type')
    const isMultipart = contentType?.includes('multipart/form-data')

    if (isMultipart && contentType) {
      headers['Content-Type'] = contentType
    } else if (!isMultipart) {
      headers['Content-Type'] = 'application/json'
    }

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 30000)

    const init: RequestInit = { method: request.method, headers, signal: controller.signal }
    let requestBodyText: string | null = null

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      if (isMultipart) {
        init.body = await request.blob()
      } else {
        requestBodyText = await request.text()
        init.body = requestBodyText
      }
    }

    const response = await fetch(url, init)
    clearTimeout(timeoutId)

    // Status codes 204 (No Content) and 205 (Reset Content) MUST NOT include a body.
    // Constructing a Response with a body on these statuses throws "Invalid response status code 204".
    if (response.status === 204 || response.status === 205) {
      return new NextResponse(null, { status: response.status })
    }

    const responseContentType = response.headers.get('content-type') ?? ''
    const body = await response.arrayBuffer()

    if (!response.ok) {
      const errorText = new TextDecoder().decode(body)

      console.error('\n========================================')
      console.error(`[API Proxy] ${request.method} ${url} → ${response.status}`)

      if (requestBodyText) {
        console.error('  REQUEST BODY:', requestBodyText)
      }

      console.error('  RESPONSE:', errorText)
      console.error('========================================\n')
    }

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
