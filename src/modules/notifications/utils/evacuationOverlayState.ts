export interface EvacuationOverlayDetail {
  visible: boolean
  title?: string
  message?: string
}

export function showEvacuationOverlay(title?: string, message?: string): void {
  if (typeof window === 'undefined') return
  window.dispatchEvent(
    new CustomEvent<EvacuationOverlayDetail>('evacuation-overlay', {
      detail: { visible: true, title, message }
    })
  )
}

export function hideEvacuationOverlay(): void {
  if (typeof window === 'undefined') return
  window.dispatchEvent(
    new CustomEvent<EvacuationOverlayDetail>('evacuation-overlay', {
      detail: { visible: false }
    })
  )
}
