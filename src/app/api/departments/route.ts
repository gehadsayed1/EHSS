import { NextRequest, NextResponse } from 'next/server'

const API_URL = process.env.API_URL || 'http://216.144.248.228/api'

export async function GET(request: NextRequest) {
  try {
    // Call external API
    const response = await fetch(`${API_URL}/Department`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      }
    })

    if (!response.ok) {
      throw new Error(`External API error: ${response.status}`)
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error in Department API:', error)
    return NextResponse.json(
      { 
        error: 'Internal server error', 
        message: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    )
  }
}
