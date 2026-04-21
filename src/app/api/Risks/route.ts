/**
 * DEPRECATED — This proxy route is not used by the application.
 * It contained hardcoded IP addresses and mock fallback data.
 * All risk data fetching goes through src/services/riskService.ts → axiosInstance → external API.
 * This file is kept as a tombstone to prevent accidental recreation.
 * TODO: Delete this file once the team confirms no external consumers exist.
 */
import { NextResponse } from 'next/server'

const gone = () => NextResponse.json({ error: 'This endpoint is deprecated and no longer active.' }, { status: 410 })

export const GET = gone
export const POST = gone
export const PUT = gone
export const DELETE = gone
