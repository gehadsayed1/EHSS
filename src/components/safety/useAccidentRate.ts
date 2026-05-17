import { useState, useCallback } from 'react'
import axiosInstance from '@/libs/axios'
import { ENDPOINT_PATHS } from '@/configs/endpointPaths'
import { AccidentRateSeverity, detectSeverity } from './severity'

export interface AccidentRateRequest {
  numberOfAccidents: number
  totalWorkHours: number
}

export interface AccidentRateResponse {
  frequencyRate: number
  interpretation: string
  interpretationAr: string
  formula: string
  formulaAr: string
  warnings?: string[]
  warningsAr?: string[]
}

export interface AccidentRateResult extends AccidentRateResponse {
  severity: AccidentRateSeverity
}

/**
 * Converts user input (in millions) to actual hours for API
 * User enters: 5 → API receives: 5,000,000
 */
export const normalizeWorkHours = (input: string | number): number => {
  if (typeof input === 'number') return input * 1_000_000

  const cleaned = input.trim().replace(/,/g, '')
  const value = parseFloat(cleaned) || 0

  return value * 1_000_000
}

export const useAccidentRate = () => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<AccidentRateResult | null>(null)

  const calculate = useCallback(async (data: AccidentRateRequest) => {
    setLoading(true)
    setError(null)

    try {
      // Use the real production API endpoint
      const response = await axiosInstance.post<AccidentRateResponse>(
        ENDPOINT_PATHS.accidentRate.calculate,
        data
      )

      const severity = detectSeverity(response.data.interpretation, response.data.interpretationAr)

      setResult({
        ...response.data,
        severity
      })

      return {
        ...response.data,
        severity
      }
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to calculate accident rate'

      setError(errorMessage)
      throw new Error(errorMessage)
    } finally {
      setLoading(false)
    }
  }, [])

  const reset = useCallback(() => {
    setResult(null)
    setError(null)
  }, [])

  return {
    loading,
    error,
    result,
    calculate,
    reset
  }
}
