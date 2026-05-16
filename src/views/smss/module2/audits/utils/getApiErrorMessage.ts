/** Extract user-facing message from axios / API error payloads. */
export function getApiErrorMessage(err: unknown, fallback: string): string {
  const data = (err as { response?: { data?: Record<string, unknown> } })?.response?.data

  if (!data) return fallback

  if (typeof data.message === 'string' && data.message.trim()) return data.message
  if (typeof data.title === 'string' && data.title.trim()) return data.title
  if (typeof data.detail === 'string' && data.detail.trim()) return data.detail

  const errors = data.errors
  if (errors && typeof errors === 'object') {
    const parts = Object.values(errors as Record<string, string[]>)
      .flat()
      .filter(Boolean)

    if (parts.length) return parts.join(' | ')
  }

  return fallback
}
