import type { KPILevel, SPIType, Threshold } from '@/types/spi'
import { THRESHOLDS } from '@/types/spi'

export function determineLevel(value: number, type: SPIType): KPILevel {
  const t: Threshold = THRESHOLDS[type]

  if (value <= t.excellent) return 'EXCELLENT'
  if (value <= t.accepted) return 'ACCEPTED'
  if (value <= t.medium) return 'MEDIUM'
  if (value <= t.high) return 'HIGH'
  return 'DANGEROUS'
}

export function getStatusColor(level: KPILevel): string {
  const colors: Record<KPILevel, string> = {
    EXCELLENT: '#56CA00',
    ACCEPTED: '#16B1FF',
    MEDIUM: '#FFB400',
    HIGH: '#FF8C00',
    DANGEROUS: '#FF4C51'
  }
  return colors[level]
}

export function getStatusBgColor(level: KPILevel): string {
  const colors: Record<KPILevel, string> = {
    EXCELLENT: '#E8F5E9',
    ACCEPTED: '#E3F2FD',
    MEDIUM: '#FFF8E1',
    HIGH: '#FFF3E0',
    DANGEROUS: '#FFEBEE'
  }
  return colors[level]
}
