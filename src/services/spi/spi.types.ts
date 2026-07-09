import type { KPILevel, SPIType } from '@/types/spi'

export interface SPIResponse {
  id: number
  name: string
  date: string
  value: number
  level: KPILevel
  type: SPIType
  userId?: string
  userName?: string
  period?: string
  department?: string
  currency?: string
}

export interface SPICalculateRequest {
  type: SPIType
  inputs: Record<string, number>
  period?: string
  department?: string
  currency?: string
}

export interface SPISaveRequest {
  type: SPIType
  value: number
  level: KPILevel
  name: string
  period?: string
  department?: string
  currency?: string
}

export interface SPIListResponse {
  items: SPIResponse[]
  total: number
  page: number
  pageSize: number
}

export interface SPIStatisticsResponse {
  totalRecords: number
  byType: Record<string, number>
  latestByType: Record<string, { value: number; level: string }>
  averageByType: Record<string, number>
}
