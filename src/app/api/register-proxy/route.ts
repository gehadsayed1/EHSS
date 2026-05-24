import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const API_URL = process.env.API_URL ?? ''
    const backendUrl = `${API_URL}/Auth/register`

    const bodyText = await request.text()

    const response = await fetch(backendUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: bodyText
    })

    const resBody = await response.arrayBuffer()

    return new NextResponse(resBody, {
      status: response.status,
      headers: {
        'Content-Type': response.headers.get('content-type') ?? 'application/json'
      }
    })
  } catch (error) {
    console.error('Register Proxy Error:', error)

    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
