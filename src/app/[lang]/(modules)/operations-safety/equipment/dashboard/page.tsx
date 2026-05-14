/**
 * Equipment Dashboard Page — CSR ONLY
 *
 * IMPORTANT: This page does NOT use SSR for statistics.
 * The dashboard fetches /api/Equipment/statistics client-side only.
 * This is intentional per the architecture spec.
 */

import DictionaryProvider from '@/contexts/DictionaryContext'
import { LocaleProvider } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import EquipmentDashboard from '@/views/smss/equipment/EquipmentDashboard'
import { getDictionary } from '@/utils/getDictionary'

type Props = {
  params: Promise<{ lang: string }>
}

export default async function EquipmentDashboardPage({ params }: Props) {
  const { lang } = await params

  const dictionaryResult = await getDictionary(lang as 'ar' | 'en').catch(() => ({}) as Record<string, unknown>)

  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <DictionaryProvider dictionary={dictionaryResult as any}>
      <LocaleProvider locale={lang as 'ar' | 'en'}>
        <EquipmentDashboard />
      </LocaleProvider>
    </DictionaryProvider>
  )
}
