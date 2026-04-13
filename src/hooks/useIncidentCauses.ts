import { useState, useEffect } from 'react'

import { getIncidentCauses } from '@/services/incident/lookupService'
import type { IncidentCause } from '@/services/incident/lookupService'

export const useIncidentCauses = () => {
  const [causes, setCauses] = useState<IncidentCause[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await getIncidentCauses()

        setCauses(data)
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Failed to load causes'

        setError(message)
      } finally {
        setLoading(false)
      }
    }

    fetch()
  }, [])

  return { causes, loading, error }
}
