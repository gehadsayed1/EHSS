// Type Imports
import type { ChildrenType } from '@core/types'
import type { Locale } from '@configs/i18n'

// Component Imports
import Providers from '@components/Providers'
import BlankLayout from '@layouts/BlankLayout'

// Config Imports
import { i18n } from '@configs/i18n'

// Util Imports
import { getSystemMode } from '@core/utils/serverHelpers'
import DictionaryProvider from '@/contexts/DictionaryContext'
import { getDictionary } from '@/utils/getDictionary'

type Props = ChildrenType & {
  params: Promise<{ lang: string }>
}

const Layout = async (props: Props) => {
  const params = await props.params
  const { children } = props

  // Type guard to ensure lang is a valid Locale
  const lang: Locale = i18n.locales.includes(params.lang as Locale) ? (params.lang as Locale) : i18n.defaultLocale

  // Vars
  const direction = i18n.langDirection[lang]
  const systemMode = await getSystemMode()
  const dictionary = await getDictionary(lang)

  return (
    <Providers direction={direction}>
      <DictionaryProvider dictionary={dictionary}>
        <BlankLayout systemMode={systemMode}>{children}</BlankLayout>
      </DictionaryProvider>
    </Providers>
  )
}

export default Layout
