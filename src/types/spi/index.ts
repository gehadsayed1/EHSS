export type KPILevel = 'EXCELLENT' | 'ACCEPTED' | 'MEDIUM' | 'HIGH' | 'DANGEROUS'

export type SPIType = 'accident-rate' | 'ltir' | 'ltifr' | 'accident-cost-rate'

export interface SPIRecord {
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

export interface Threshold {
  excellent: number
  accepted: number
  medium: number
  high: number
  dangerous: number
}

export interface SPIFormInputs {
  numberOfAccidents?: number
  numberOfEmployees?: number
  lostTimeInjuries?: number
  workingHours?: number
  injuries?: number
  hours?: number
  totalCost?: number
  totalAccidents?: number
  period: string
  department: string
  currency: string
}

export interface SPIResult {
  value: number
  level: KPILevel
  label: string
  color: string
  formula: string
}

export const THRESHOLDS: Record<SPIType, Threshold> = {
  'accident-rate': { excellent: 0, accepted: 2, medium: 5, high: 10, dangerous: Infinity },
  ltir: { excellent: 0, accepted: 1, medium: 3, high: 5, dangerous: Infinity },
  ltifr: { excellent: 0, accepted: 2, medium: 5, high: 10, dangerous: Infinity },
  'accident-cost-rate': { excellent: 0, accepted: 1000, medium: 5000, high: 20000, dangerous: Infinity }
}

export const STATUS_COLORS: Record<KPILevel, string> = {
  EXCELLENT: '#56CA00',
  ACCEPTED: '#16B1FF',
  MEDIUM: '#FFB400',
  HIGH: '#FF8C00',
  DANGEROUS: '#FF4C51'
}

export const STATUS_COLORS_MUI: Record<KPILevel, 'success' | 'info' | 'warning' | 'error'> = {
  EXCELLENT: 'success',
  ACCEPTED: 'info',
  MEDIUM: 'warning',
  HIGH: 'warning',
  DANGEROUS: 'error'
}

export const SPI_LABELS: Record<KPILevel, string> = {
  EXCELLENT: 'excellent',
  ACCEPTED: 'accepted',
  MEDIUM: 'medium',
  HIGH: 'high',
  DANGEROUS: 'dangerous'
}
