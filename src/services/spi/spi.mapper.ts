import type { SPIRecord, KPILevel, SPIType } from '@/types/spi'
import type { SPIResponse, SPISaveRequest } from './spi.types'

export function mapResponseToRecord(response: SPIResponse): SPIRecord {
  return {
    id: response.id,
    name: response.name,
    date: response.date,
    value: response.value,
    level: response.level as KPILevel,
    type: response.type as SPIType,
    userId: response.userId,
    userName: response.userName,
    period: response.period,
    department: response.department,
    currency: response.currency
  }
}

export function mapRecordsToSaveRequests(records: SPIRecord[]): SPISaveRequest[] {
  return records.map(r => ({
    type: r.type,
    value: r.value,
    level: r.level,
    name: r.name,
    period: r.period,
    department: r.department,
    currency: r.currency
  }))
}
