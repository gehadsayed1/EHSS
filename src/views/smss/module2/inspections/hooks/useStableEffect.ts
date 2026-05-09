import { useEffect, useRef, useCallback } from 'react'

/**
 * STABLE EFFECT HOOK
 * 
 * Prevents unstable dependencies and cascading fetch triggers
 * 
 * RULES:
 * - No unstable object dependencies
 * - No cascading fetch triggers
 * - Proper cleanup and guards
 */

export const useStableEffect = (
  effect: () => void | (() => void),
  deps: React.DependencyList,
  options?: {
    skipFirstRun?: boolean
    cleanup?: () => void
  }
) => {
  const hasRun = useRef(false)
  const cleanupRef = useRef<(() => void) | undefined>(undefined)

  useEffect(() => {
    // Skip first run if requested
    if (options?.skipFirstRun && !hasRun.current) {
      hasRun.current = true
      return
    }

    // Run previous cleanup
    if (cleanupRef.current) {
      cleanupRef.current()
    }

    // Run effect and store cleanup
    const cleanup = effect()
    cleanupRef.current = cleanup || undefined

    return () => {
      if (cleanup) {
        cleanup()
      }
    }
  }, deps)
}

/**
 * STABLE DEBOUNCED EFFECT
 * 
 * Prevents rapid successive effect executions
 */
export const useDebouncedEffect = (
  effect: () => void,
  deps: React.DependencyList,
  delay: number = 300
) => {
  const timeoutRef = useRef<NodeJS.Timeout | undefined>(undefined)

  useEffect(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }

    timeoutRef.current = setTimeout(() => {
      effect()
    }, delay)

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, deps)
}

/**
 * STABLE FETCH EFFECT
 * 
 * Prevents duplicate fetch calls and race conditions
 */
export const useStableFetch = <T>(
  fetchFn: () => Promise<T>,
  deps: React.DependencyList,
  options?: {
    enabled?: boolean
    onSuccess?: (data: T) => void
    onError?: (error: Error) => void
  }
) => {
  const mountedRef = useRef(true)
  const abortControllerRef = useRef<AbortController | undefined>(undefined)

  useEffect(() => {
    // Cleanup on unmount
    return () => {
      mountedRef.current = false
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
    }
  }, [])

  useEffect(() => {
    if (options?.enabled === false) {
      return
    }

    let isCancelled = false

    const execute = async () => {
      // Cancel previous request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }

      abortControllerRef.current = new (globalThis.AbortController || AbortController)()

      try {
        const result = await fetchFn()
        
        if (!isCancelled && mountedRef.current) {
          options?.onSuccess?.(result)
        }
      } catch (error) {
        if (!isCancelled && mountedRef.current) {
          options?.onError?.(error as Error)
        }
      }
    }

    execute()

    return () => {
      isCancelled = true
    }
  }, deps)
}
