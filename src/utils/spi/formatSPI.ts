import type { KPILevel, SPIType } from '@/types/spi'
import { SPI_LABELS } from '@/types/spi'

const LEVEL_NUMBER_MAP: Record<number, KPILevel> = {
  0: 'EXCELLENT',
  1: 'ACCEPTED',
  2: 'MEDIUM',
  3: 'HIGH',
  4: 'DANGEROUS'
}
const LEVEL_STRING_MAP: Record<KPILevel, number> = {
  EXCELLENT: 0,
  ACCEPTED: 1,
  MEDIUM: 2,
  HIGH: 3,
  DANGEROUS: 4
}

export function mapAPILevel(level: unknown): KPILevel {
  if (typeof level === 'number') return LEVEL_NUMBER_MAP[level] || 'EXCELLENT'

  if (typeof level === 'string') {
    const asNum = Number(level)

    if (!Number.isNaN(asNum)) return LEVEL_NUMBER_MAP[asNum] || 'EXCELLENT'

    return (level as KPILevel) in LEVEL_STRING_MAP ? (level as KPILevel) : 'EXCELLENT'
  }

  return 'EXCELLENT'
}

export function reverseMapAPILevel(level: KPILevel): number {
  return LEVEL_STRING_MAP[level] ?? 1
}

const SPI_TYPE_MAP: Record<SPIType, number> = {
  'accident-rate': 0,
  ltir: 1,
  ltifr: 2,
  'accident-cost-rate': 3
}

export function reverseMapSPIType(type: SPIType): number {
  return SPI_TYPE_MAP[type] ?? 0
}

export function formatSPIValue(value: number, type: SPIType, decimals: number = 2): string {
  if (type === 'accident-cost-rate') {
    return value.toFixed(decimals)
  }
  return value.toFixed(decimals)
}

export function getLevelLabel(level: KPILevel, dictionary: Record<string, any>): string {
  const key = SPI_LABELS[level]
  return dictionary?.spi?.[key] || level
}

export function getColorForLevel(level: KPILevel | undefined): string {
  const colors: Record<KPILevel, string> = {
    EXCELLENT: '#56CA00',
    ACCEPTED: '#16B1FF',
    MEDIUM: '#FFB400',
    HIGH: '#FF8C00',
    DANGEROUS: '#FF4C51'
  }
  return level ? colors[level] : colors.EXCELLENT
}

export function getMuiColorForLevel(level: KPILevel | undefined): 'success' | 'info' | 'warning' | 'error' {
  const colors: Record<KPILevel, 'success' | 'info' | 'warning' | 'error'> = {
    EXCELLENT: 'success',
    ACCEPTED: 'info',
    MEDIUM: 'warning',
    HIGH: 'warning',
    DANGEROUS: 'error'
  }
  return level ? colors[level] : 'info'
}

export const LEVEL_EMOJIS: Record<KPILevel, string> = {
  EXCELLENT: '🎉',
  ACCEPTED: '👍',
  MEDIUM: '😐',
  HIGH: '😟',
  DANGEROUS: '🚨'
}

export const LEVEL_ICONS: Record<KPILevel, string> = {
  EXCELLENT: 'ri-emotion-happy-line',
  ACCEPTED: 'ri-checkbox-circle-line',
  MEDIUM: 'ri-alert-line',
  HIGH: 'ri-error-warning-line',
  DANGEROUS: 'ri-close-circle-line'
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
