import { QueryClient } from '@tanstack/react-query'

let _queryClient: QueryClient | null = null

export function getNotificationQueryClient(): QueryClient {
  if (!_queryClient) {
    _queryClient = new QueryClient({
      defaultOptions: {
        queries: {
          staleTime: 30_000,
          refetchOnWindowFocus: false,
          retry: 1
        }
      }
    })
  }

  return _queryClient
}

export function resetNotificationQueryClient(): void {
  _queryClient = null
}
