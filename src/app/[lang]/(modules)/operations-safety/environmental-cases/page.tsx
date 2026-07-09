/**
 * Environmental Cases List Page — Server Component (SSR entry point)
 *
 * SSR CONTRACT:
 *   1. Server reads searchParams → builds query params
 *   2. fetchEnvironmentalCases + fetchEnvironmentalTemplates run in parallel
 *   3. Results passed as props to EnvironmentalCasesList (client container)
 *   4. Client container NEVER re-fetches the case list
 *
 * CACHE TAGS:
 *   - CACHE_TAGS.envCases    → invalidated by create/delete/close actions
 *   - CACHE_TAGS.envTemplates → invalidated by template mutations
 */

import DictionaryProvider from '@/contexts/DictionaryContext'
import { LocaleProvider } from '@/app/[lang]/(modules)/operations-safety/_context/LocaleContext'
import EnvironmentalCasesList from '@/views/smss/module2/environmental-cases/list/EnvironmentalCasesList'
import { fetchEnvironmentalCases, fetchEnvironmentalTemplates } from '@/server/queries/environmentalQueries'
import { parsePage, parsePageSize } from '@/lib/pagination'
import { getDictionary } from '@/utils/getDictionary'
import type { EnvironmentalCasesParams } from '@/server/queries/environmentalQueries'
import { checkPagePermission } from '@/features/permissions/utils/checkPagePermission'
import { PERMISSIONS } from '@/features/permissions/constants/permissions'
import { redirectActionOnlyUser } from '@/features/permissions/utils/redirectActionOnlyUser'

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>
  params: Promise<{ lang: string }>
}

export default async function EnvironmentalCasesPage({ searchParams, params }: Props) {
  await redirectActionOnlyUser('Environmental', [7, 19], (await params).lang)
  
  const sp = await searchParams
  const { lang } = await params

  await checkPagePermission(PERMISSIONS.ENVIRONMENTAL.VIEW)

  const queryParams: EnvironmentalCasesParams = {
    Page: parsePage(sp),
    PageSize: parsePageSize(sp),
    SearchTerm: typeof sp.SearchTerm === 'string' ? sp.SearchTerm : undefined,
    status: typeof sp.status === 'string' ? sp.status : undefined,
    caseTypeId: typeof sp.caseTypeId === 'string' ? sp.caseTypeId : undefined,
    from: typeof sp.from === 'string' ? sp.from : undefined,
    to: typeof sp.to === 'string' ? sp.to : undefined
  }

  const [dictionaryResult, casesResult, templatesResult] = await Promise.allSettled([
    getDictionary(lang as 'ar' | 'en'),
    fetchEnvironmentalCases(queryParams),
    fetchEnvironmentalTemplates()
  ])

  const initialCases = casesResult.status === 'fulfilled' ? casesResult.value : undefined
  const initialTemplates = templatesResult.status === 'fulfilled' ? templatesResult.value : []

  if (process.env.NODE_ENV === 'development') {
    if (casesResult.status === 'rejected') {
      console.warn('[EnvironmentalCasesPage] Failed to fetch cases:', casesResult.reason)
    }

    if (templatesResult.status === 'rejected') {
      console.warn('[EnvironmentalCasesPage] Failed to fetch templates:', templatesResult.reason)
    }
  }

  return (
    <DictionaryProvider dictionary={dictionaryResult.status === 'fulfilled' ? dictionaryResult.value : ({} as any)}>
      <LocaleProvider locale={lang as 'ar' | 'en'}>
        <EnvironmentalCasesList initialCases={initialCases} initialTemplates={initialTemplates} />
      </LocaleProvider>
    </DictionaryProvider>
  )
}
