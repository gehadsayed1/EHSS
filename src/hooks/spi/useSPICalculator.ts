'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { calculateSPIAPI } from '@/services/spi'
import { mapAPILevel } from '@/utils/spi'
import type { KPILevel } from '@/types/spi'

export function useSPICalculator(type: string) {
  const [result, setResult] = useState<{ value: number; level: KPILevel } | null>(null)
  const [displayValue, setDisplayValue] = useState(0)
  const [calculating, setCalculating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const prevRef = useRef<number | null>(null)

  useEffect(() => {
    if (!result) { setDisplayValue(0); return }
    if (prevRef.current === result.value) return
    prevRef.current = result.value
    const end = result.value
    let start = 0
    const duration = 800
    const inc = end / (duration / 16)
    const t = setInterval(() => {
      start += inc
      if (start >= end) { setDisplayValue(end); clearInterval(t) }
      else setDisplayValue(start)
    }, 16)
    return () => clearInterval(t)
  }, [result])

  const calculate = useCallback(async (inputs: Record<string, number>) => {
    setCalculating(true)
    setError(null)
    try {
      const response = await calculateSPIAPI(type, inputs)
      setResult({ value: response.value, level: mapAPILevel(response.level) })
    } catch (err: any) {
      setError(err?.message || 'Calculation failed')
    } finally {
      setCalculating(false)
    }
  }, [type])

  const reset = useCallback(() => {
    setResult(null)
    setError(null)
    prevRef.current = null
    setDisplayValue(0)
  }, [])

  return { result, displayValue, calculating, error, calculate, reset }
}
