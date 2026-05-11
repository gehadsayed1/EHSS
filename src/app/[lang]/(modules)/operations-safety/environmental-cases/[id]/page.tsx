/**
 * Environmental Case Detail Page — Server Component (SSR entry point)
 *
 * SSR CONTRACT:
 *   1. Server fetches full CaseDetailType by ID (includes requirements[])
 *   2. Full case passed as prop to EnvironmentalCaseDetail (client shell)
 *   3. Client shell NEVER re-fetches the case on mount
 *   4. Silent refresh only after mutations (getCaseById client-side)
 *
 * CACHE TAGS:
 *   - CACHE_TAGS.envCaseById(id) → invalidated by update/close/requirement actions
 */

import DictionaryProvider from '@/contexts/DictionaryContext'
import { LocaleProvider } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import EnvironmentalCaseDetail from '@/views/smss/module2/environmental-cases/detail/EnvironmentalCaseDetail'
import { fetchEnvironmentalCaseById } from '@/server/queries/environmentalQueries'
import { getDictionary } from '@/utils/getDictionary'

type Props = {
  params: Promise<{ lang: string; id: string }>
}

export default async function EnvironmentalCaseDetailPage({ params }: Props) {
  const { lang, id } = await params

  const [dictionary, caseData] = await Promise.allSettled([
    getDictionary(lang as 'ar' | 'en'),
    fetchEnvironmentalCaseById(id)
  ])

  // If case fetch fails, surface a clean error rather than crashing
  if (caseData.status === 'rejected') {
    return (
      <LocaleProvider locale={lang as 'ar' | 'en'}>
        <div style={{ padding: 32, textAlign: 'center' }}>
          <p>{lang === 'ar' ? 'تعذر تحميل بيانات الحالة' : 'Failed to load case data'}</p>
        </div>
      </LocaleProvider>
    )
  }

  return (
    <DictionaryProvider dictionary={dictionary.status === 'fulfilled' ? dictionary.value : {}}>
      <LocaleProvider locale={lang as 'ar' | 'en'}>
        <EnvironmentalCaseDetail initialCase={caseData.value} />
      </LocaleProvider>
    </DictionaryProvider>
  )
}
