'use client'

import { useState, useEffect, useCallback } from 'react'

import { getGasReadings } from '@/services/operations-safety-services/confinedSpace'
import type { ConfinedSpaceGasReading } from '@/services/operations-safety-services/confinedSpace'

type GasReadingsState = {
  readings: ConfinedSpaceGasReading[]
  status: 'idle' | 'loading' | 'loaded'
}

export function useGasReadings(permitId: string) {
  const [state, setState] = useState<GasReadingsState>({ readings: [], status: 'idle' })

  const load = useCallback(async () => {
    setState(s => ({ ...s, status: 'loading' }))

    try {
      const data = await getGasReadings(permitId)

      setState({ readings: Array.isArray(data) ? data : [], status: 'loaded' })
    } catch {
      setState({ readings: [], status: 'loaded' })
    }
  }, [permitId])

  useEffect(() => {
    load()
  }, [load])

  return { ...state, reload: load }
}
