'use client'

import { useState, useEffect } from 'react'

// SSR-safe date formatting utility
export const useSSRSafeDate = () => {
  const [isClient, setIsClient] = useState(false)
  
  useEffect(() => {
    setIsClient(true)
  }, [])
  
  const formatDate = (date: Date, locale: string, options: Intl.DateTimeFormatOptions) => {
    if (!isClient) {
      // Server-side: return a simple, deterministic format
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    }
    
    // Client-side: use proper locale formatting
    try {
      return date.toLocaleDateString(locale, options)
    } catch (error) {
      // Fallback to simple format if locale formatting fails
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    }
  }
  
  const formatTime = (date: Date, locale: string, options: Intl.DateTimeFormatOptions) => {
    if (!isClient) {
      // Server-side: return a simple, deterministic format
      return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
    }
    
    // Client-side: use proper locale formatting
    try {
      return date.toLocaleTimeString(locale, options)
    } catch (error) {
      // Fallback to simple format if locale formatting fails
      return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
    }
  }
  
  return { formatDate, formatTime, isClient }
}

// Non-hook version for components that don't need reactivity
export const formatDateSSRSafe = (date: Date, locale: string, options: Intl.DateTimeFormatOptions, isClient: boolean) => {
  if (!isClient) {
    // Server-side: return a simple, deterministic format
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  }
  
  // Client-side: use proper locale formatting
  try {
    return date.toLocaleDateString(locale, options)
  } catch (error) {
    // Fallback to simple format if locale formatting fails
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  }
}

export const formatTimeSSRSafe = (date: Date, locale: string, options: Intl.DateTimeFormatOptions, isClient: boolean) => {
  if (!isClient) {
    // Server-side: return a simple, deterministic format
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
  }
  
  // Client-side: use proper locale formatting
  try {
    return date.toLocaleTimeString(locale, options)
  } catch (error) {
    // Fallback to simple format if locale formatting fails
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
  }
}
