import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import { reverseMapAPILevel, reverseMapSPIType } from '@/utils/spi'
import type { KPILevel, SPIType } from '@/types/spi'
import type { SPIResponse, SPIStatisticsResponse } from './spi.types'

const EP = ENDPOINT_PATHS.spi

export async function calculateSPIAPI(type: string, inputs: Record<string, number>) {
  let url = ''

  switch (type) {
    case 'accident-rate':
      url = EP.accidentRateCalculate
      break
    case 'ltir':
      url = EP.ltirCalculate
      break
    case 'ltifr':
      url = EP.ltifrCalculate
      break
    case 'accident-cost-rate':
      url = EP.accidentCostRateCalculate
      break
    default:
      throw new Error(`Unknown SPI type: ${type}`)
  }

  const response = await axiosInstance.post<{ value: number; level: string }>(url, inputs)

  return response.data
}

export async function fetchSPIHistory(type?: string): Promise<SPIResponse[]> {
  const url = type ? EP.historyByType(type) : EP.history
  const response = await axiosInstance.get<SPIResponse[]>(url)

  return Array.isArray(response.data) ? response.data : []
}

export async function saveSPIHistory(data: {
  type: string
  value: number
  level: string
  name: string
  period?: string
  department?: string
  currency?: string
}): Promise<SPIResponse> {
  const response = await axiosInstance.post<SPIResponse>(EP.saveHistory, {
    ...data,
    type: reverseMapSPIType(data.type as SPIType),
    level: reverseMapAPILevel(data.level as KPILevel)
  })

  return response.data
}

export async function deleteSPIHistory(id: string): Promise<void> {
  await axiosInstance.delete(EP.deleteHistory(id))
}

export async function fetchSPIStatistics(): Promise<SPIStatisticsResponse> {
  const response = await axiosInstance.get<SPIStatisticsResponse>(EP.statistics)

  return response.data
}
