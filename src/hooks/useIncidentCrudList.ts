import { useCallback, useEffect, useState, useRef } from 'react'

type FetchItems<TItem> = (incidentId: string) => Promise<TItem[]>

export const useIncidentCrudList = <TItem,>(
  incidentId: string,
  fetchItems: FetchItems<TItem>,
  entityLabel: string
) => {
  const [data, setData] = useState<TItem[]>([])
  const [loading, setLoading] = useState(false)
  const fetchItemsRef = useRef(fetchItems)

  // Update ref whenever fetchItems changes
  useEffect(() => {
    fetchItemsRef.current = fetchItems
  }, [fetchItems])

  const refetch = useCallback(async () => {
    if (!incidentId) {
      setData([])

      return
    }

    setLoading(true)

    try {
      const items = await fetchItemsRef.current(incidentId)

      setData(items)
    } catch (error) {
      console.error(`Failed to fetch ${entityLabel}:`, error)
    } finally {
      setLoading(false)
    }
  }, [entityLabel, incidentId])

  useEffect(() => {
    refetch()
  }, [refetch])


  return {
    data,
    loading,
    refetch
  }
}
