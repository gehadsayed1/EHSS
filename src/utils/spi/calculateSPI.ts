import type { SPIType } from '@/types/spi'

export function calculateAccidentRate(accidents: number, employees: number): number {
  if (employees <= 0) return 0
  return (accidents / employees) * 1000
}

export function calculateLTIR(lostTimeInjuries: number, workingHours: number): number {
  if (workingHours <= 0) return 0
  return (lostTimeInjuries * 200000) / workingHours
}

export function calculateLTIFR(injuries: number, hours: number): number {
  if (hours <= 0) return 0
  return (injuries * 1000000) / hours
}

export function calculateAccidentCostRate(totalCost: number, numberOfAccidents: number): number {
  if (numberOfAccidents <= 0) return 0
  return totalCost / numberOfAccidents
}

export function calculateSPI(type: SPIType, inputs: Record<string, number>): number {
  switch (type) {
    case 'accident-rate':
      return calculateAccidentRate(inputs.numberOfAccidents ?? 0, inputs.numberOfEmployees ?? 0)
    case 'ltir':
      return calculateLTIR(inputs.lostTimeInjuries ?? 0, inputs.workingHours ?? 0)
    case 'ltifr':
      return calculateLTIFR(inputs.injuries ?? 0, inputs.hours ?? 0)
    case 'accident-cost-rate':
      return calculateAccidentCostRate(inputs.totalCost ?? 0, inputs.totalAccidents ?? 0)
    default:
      return 0
  }
}

export function getSPIFormula(type: SPIType): string {
  switch (type) {
    case 'accident-rate':
      return 'accidentRateFormula'
    case 'ltir':
      return 'ltirFormula'
    case 'ltifr':
      return 'ltifrFormula'
    case 'accident-cost-rate':
      return 'accidentCostRateFormula'
    default:
      return ''
  }
}
