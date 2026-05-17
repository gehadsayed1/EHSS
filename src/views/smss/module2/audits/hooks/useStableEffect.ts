import { useEffect, useRef } from 'react'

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, delay, effect])
}

/**
 * STABLE EFFECT HOOK
 */
export const useStableEffect = (
  effect: () => void | (() => void),
  deps: React.DependencyList,
  options?: {
    skipFirstRun?: boolean
  }
) => {
  const hasRun = useRef(false)
  const cleanupRef = useRef<(() => void) | undefined>(undefined)

  useEffect(() => {
    if (options?.skipFirstRun && !hasRun.current) {
      hasRun.current = true
      return
    }

    if (cleanupRef.current) {
      cleanupRef.current()
    }

    const cleanup = effect()
    cleanupRef.current = cleanup || undefined

    return () => {
      if (cleanup) {
        cleanup()
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, effect, options?.skipFirstRun])
}
