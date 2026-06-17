'use client'

import React, { createContext, useContext, type ReactNode } from 'react'

export type Locale = 'en' | 'ar'

interface LocaleContextValue {
  locale: Locale
}

const LocaleContext = createContext<LocaleContextValue | undefined>(undefined)

export function LocaleProvider({ children, locale }: { children: ReactNode; locale: Locale }): React.ReactElement {
  return React.createElement(
    LocaleContext.Provider,
    { value: { locale } },
    children
  )
}

export function useLocale(): Locale {
  const context = useContext(LocaleContext)

  if (!context) {
    throw new Error('useLocale must be used within a LocaleProvider in operations-safety module')
  }

  
return context.locale
}
