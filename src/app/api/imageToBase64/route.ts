// app/api/imageToBase64/imageToBase64/route.ts
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const imageUrl = searchParams.get('url')

  if (!imageUrl) {
    return NextResponse.json({ error: 'URL parameter is required' }, { status: 400 })
  }

  try {
    const response = await fetch(imageUrl)

    if (!response.ok) {
      return NextResponse.json({ error: 'Failed to fetch remote image' }, { status: response.status })
    }

    const arrayBuffer = await response.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    const contentType = response.headers.get('content-type') || 'image/jpeg'
    const base64 = buffer.toString('base64')
    const dataUrl = `data:${contentType};base64,${base64}`

    return NextResponse.json({ base64: dataUrl })
  } catch (error) {
    console.error('API Error:', error)

    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
  }
}
