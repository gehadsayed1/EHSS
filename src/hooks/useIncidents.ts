import { useState, useEffect } from 'react'

import type { Incident } from '@/types/incidents'
import { getIncidents } from '@/services/incidents.service'

export const useIncidents = () => {
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchIncidents = async () => {
    setLoading(true)
    setError(null)

    try {
      const data = await getIncidents()

      setIncidents(data)
    } catch (err: any) {
      setError(err.message || 'Failed to fetch incidents')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // Optionally fetch incidents on mount
    // fetchIncidents()
  }, [])

  return {
    incidents,
    loading,
    error,
    fetchIncidents
  }
}
