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
