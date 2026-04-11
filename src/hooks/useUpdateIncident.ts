import { useState } from 'react'

import { updateIncidentDetails } from '@/services/incidentService'
import type { UpdateIncidentCausesPayload } from '@/types/incidents'

export const useUpdateIncident = (id: string, onSuccess?: () => void) => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const updateCauses = async (payload: UpdateIncidentCausesPayload) => {
    setLoading(true)
    setError(null)
    setSuccess(false)

    try {
      await updateIncidentDetails(id, payload)
      setSuccess(true)
      onSuccess?.()
    } catch (err: any) {
      console.error('Failed to update incident causes:', err)
      setError(err.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return {
    updateCauses,
    loading,
    error,
    success
  }
}
