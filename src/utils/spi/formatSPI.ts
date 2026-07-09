import type { KPILevel, SPIType } from '@/types/spi'
import { SPI_LABELS } from '@/types/spi'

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

export function getColorForLevel(level: KPILevel): string {
  const colors: Record<KPILevel, string> = {
    EXCELLENT: '#56CA00',
    ACCEPTED: '#16B1FF',
    MEDIUM: '#FFB400',
    HIGH: '#FF8C00',
    DANGEROUS: '#FF4C51'
  }
  return colors[level]
}

export function getMuiColorForLevel(level: KPILevel): 'success' | 'info' | 'warning' | 'error' {
  const colors: Record<KPILevel, 'success' | 'info' | 'warning' | 'error'> = {
    EXCELLENT: 'success',
    ACCEPTED: 'info',
    MEDIUM: 'warning',
    HIGH: 'warning',
    DANGEROUS: 'error'
  }
  return colors[level]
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
